import argparse
import json
import random
import re
from datetime import datetime
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent
DATASET_DIR = PROJECT_DIR / "dataset"
MODEL_DIR = BASE_DIR / "model"

IMG_SIZE = (160, 160)
DEFAULT_BATCH_SIZE = 32
DEFAULT_EPOCHS = 80
SEED = 123
tf = None


def crop_aliases(crop_name):
    aliases = {crop_name, crop_name.replace("_", "")}

    if crop_name == "chilli":
        aliases.add("chili")

    return aliases


def normalize_disease_name(raw_name, crop_name):
    disease_name = raw_name.lower().replace(" ", "_")
    disease_name = re.sub(r"_+", "_", disease_name).strip("_")

    for alias in sorted(crop_aliases(crop_name), key=len, reverse=True):
        prefix = f"{alias}_"

        if disease_name.startswith(prefix):
            return disease_name[len(prefix) :]

    return disease_name


def discover_dataset(dataset_dir, max_images_per_class=None):
    samples = {"train": [], "test": []}
    class_names = []
    class_counts = {"train": {}, "test": {}}

    for crop_dir in sorted(path for path in dataset_dir.iterdir() if path.is_dir()):
        crop_name = crop_dir.name.lower().replace(" ", "_")

        for split in samples:
            split_dir = crop_dir / split
            if not split_dir.exists():
                continue

            for disease_dir in sorted(path for path in split_dir.iterdir() if path.is_dir()):
                disease_name = normalize_disease_name(disease_dir.name, crop_name)
                class_name = f"{crop_name}__{disease_name}"

                if class_name not in class_names:
                    class_names.append(class_name)

                for image_path in disease_dir.iterdir():
                    if image_path.suffix.lower() in {".jpg", ".jpeg", ".png", ".bmp"}:
                        current_count = class_counts[split].get(class_name, 0)

                        if max_images_per_class and current_count >= max_images_per_class:
                            continue

                        samples[split].append((str(image_path), class_name))
                        class_counts[split][class_name] = current_count + 1

    class_names = sorted(class_names)
    class_to_index = {name: index for index, name in enumerate(class_names)}

    encoded_samples = {}
    for split, split_samples in samples.items():
        encoded_samples[split] = [
            (path, class_to_index[class_name]) for path, class_name in split_samples
        ]

    return encoded_samples, class_names, class_to_index


def split_train_validation(train_samples, validation_fraction):
    shuffled = train_samples[:]
    random.Random(SEED).shuffle(shuffled)
    validation_count = max(1, int(len(shuffled) * validation_fraction))
    return shuffled[validation_count:], shuffled[:validation_count]


def decode_image(path, label, image_size):
    image_bytes = tf.io.read_file(path)
    image = tf.image.decode_image(image_bytes, channels=3, expand_animations=False)
    image = tf.image.resize(image, image_size)
    image = tf.cast(image, tf.float32)
    image = tf.keras.applications.mobilenet_v2.preprocess_input(image)
    return image, label


def augment(image, label):
    image = tf.image.random_flip_left_right(image)
    image = tf.image.random_flip_up_down(image)
    image = tf.image.random_brightness(image, max_delta=0.08)
    image = tf.image.random_contrast(image, lower=0.85, upper=1.15)
    return image, label


def make_dataset(samples, batch_size, image_size, training=False):
    paths = [path for path, _ in samples]
    labels = [label for _, label in samples]

    dataset = tf.data.Dataset.from_tensor_slices((paths, labels))

    if training:
        dataset = dataset.shuffle(min(len(samples), 5000), seed=SEED, reshuffle_each_iteration=True)

    dataset = dataset.map(
        lambda path, label: decode_image(path, label, image_size),
        num_parallel_calls=tf.data.AUTOTUNE,
    )

    if training:
        dataset = dataset.map(augment, num_parallel_calls=tf.data.AUTOTUNE)

    return dataset.batch(batch_size).prefetch(tf.data.AUTOTUNE)


def conv_block(x, filters):
    x = tf.keras.layers.Conv2D(filters, 3, padding="same", use_bias=False)(x)
    x = tf.keras.layers.BatchNormalization()(x)
    x = tf.keras.layers.Activation("relu")(x)
    x = tf.keras.layers.Conv2D(filters, 3, padding="same", use_bias=False)(x)
    x = tf.keras.layers.BatchNormalization()(x)
    return tf.keras.layers.Activation("relu")(x)


def build_cnn(num_classes, image_size):
    inputs = tf.keras.Input(shape=image_size + (3,))
    x = conv_block(inputs, 32)
    x = tf.keras.layers.MaxPooling2D()(x)
    x = conv_block(x, 64)
    x = tf.keras.layers.MaxPooling2D()(x)
    x = conv_block(x, 128)
    x = tf.keras.layers.MaxPooling2D()(x)
    x = conv_block(x, 256)
    x = tf.keras.layers.GlobalAveragePooling2D()(x)
    x = tf.keras.layers.Dropout(0.35)(x)
    x = tf.keras.layers.Dense(256, activation="relu")(x)
    x = tf.keras.layers.Dropout(0.25)(x)
    outputs = tf.keras.layers.Dense(num_classes, activation="softmax")(x)
    return tf.keras.Model(inputs, outputs, name="cnn_crop_disease_classifier")


def append_ndvi_channel(image):
    red = image[..., 0:1]
    green = image[..., 1:2]
    blue = image[..., 2:3]
    pseudo_nir = green + blue
    ndvi = (pseudo_nir - red) / (pseudo_nir + red + 1e-6)
    return tf.concat([image, ndvi], axis=-1)


def build_ndvi_cnn(num_classes, image_size):
    inputs = tf.keras.Input(shape=image_size + (3,))
    x = tf.keras.layers.Lambda(append_ndvi_channel, name="pseudo_ndvi_channel")(inputs)
    x = conv_block(x, 32)
    x = tf.keras.layers.MaxPooling2D()(x)
    x = conv_block(x, 64)
    x = tf.keras.layers.MaxPooling2D()(x)
    x = conv_block(x, 128)
    x = tf.keras.layers.MaxPooling2D()(x)
    x = conv_block(x, 256)
    x = tf.keras.layers.GlobalAveragePooling2D()(x)
    x = tf.keras.layers.Dropout(0.35)(x)
    x = tf.keras.layers.Dense(256, activation="relu")(x)
    x = tf.keras.layers.Dropout(0.25)(x)
    outputs = tf.keras.layers.Dense(num_classes, activation="softmax")(x)
    return tf.keras.Model(inputs, outputs, name="ndvi_cnn_crop_disease_classifier")


def build_unet_classifier(num_classes, image_size):
    inputs = tf.keras.Input(shape=image_size + (3,))

    c1 = conv_block(inputs, 32)
    p1 = tf.keras.layers.MaxPooling2D()(c1)
    c2 = conv_block(p1, 64)
    p2 = tf.keras.layers.MaxPooling2D()(c2)
    c3 = conv_block(p2, 128)
    p3 = tf.keras.layers.MaxPooling2D()(c3)

    bridge = conv_block(p3, 256)

    u3 = tf.keras.layers.UpSampling2D()(bridge)
    u3 = tf.keras.layers.Concatenate()([u3, c3])
    c4 = conv_block(u3, 128)
    u2 = tf.keras.layers.UpSampling2D()(c4)
    u2 = tf.keras.layers.Concatenate()([u2, c2])
    c5 = conv_block(u2, 64)
    u1 = tf.keras.layers.UpSampling2D()(c5)
    u1 = tf.keras.layers.Concatenate()([u1, c1])
    c6 = conv_block(u1, 32)

    x = tf.keras.layers.GlobalAveragePooling2D()(c6)
    x = tf.keras.layers.Dropout(0.35)(x)
    x = tf.keras.layers.Dense(256, activation="relu")(x)
    x = tf.keras.layers.Dropout(0.25)(x)
    outputs = tf.keras.layers.Dense(num_classes, activation="softmax")(x)
    return tf.keras.Model(inputs, outputs, name="unet_crop_disease_classifier")


MODEL_BUILDERS = {
    "cnn": build_cnn,
    "ndvi": build_ndvi_cnn,
    "unet": build_unet_classifier,
}


def make_accuracy_target_callback(target):
    class AccuracyTarget(tf.keras.callbacks.Callback):
        def on_epoch_end(self, epoch, logs=None):
            logs = logs or {}
            train_accuracy = logs.get("accuracy", 0)
            validation_accuracy = logs.get("val_accuracy", 0)

            if train_accuracy >= target and validation_accuracy >= target:
                print(
                    f"\nTarget reached: train={train_accuracy:.4f}, "
                    f"validation={validation_accuracy:.4f}"
                )
                self.model.stop_training = True

    return AccuracyTarget()


def compile_model(model, learning_rate):
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=learning_rate),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )


def train_one_model(name, datasets, num_classes, args):
    output_path = MODEL_DIR / f"crop_disease_{name}_model.keras"
    report_path = MODEL_DIR / f"training_report_{name}.json"

    model = MODEL_BUILDERS[name](num_classes, tuple(args.image_size))
    compile_model(model, args.learning_rate)

    if args.epochs <= 0:
        return {
            "model": name,
            "status": "build_only",
            "parameters": model.count_params(),
            "image_size": args.image_size,
            "num_classes": num_classes,
        }

    callbacks = [
        tf.keras.callbacks.ModelCheckpoint(
            filepath=str(output_path),
            monitor="val_accuracy",
            mode="max",
            save_best_only=True,
            verbose=1,
        ),
        tf.keras.callbacks.EarlyStopping(
            monitor="val_accuracy",
            mode="max",
            patience=args.patience,
            restore_best_weights=True,
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.5,
            patience=max(2, args.patience // 3),
            min_lr=1e-7,
        ),
        make_accuracy_target_callback(args.target_accuracy),
    ]

    history = model.fit(
        datasets["train"],
        validation_data=datasets["validation"],
        epochs=args.epochs,
        callbacks=callbacks,
    )

    test_loss, test_accuracy = model.evaluate(datasets["test"], verbose=1)
    model.save(output_path)

    report = {
        "model": name,
        "saved_model": str(output_path),
        "image_size": args.image_size,
        "epochs_requested": args.epochs,
        "epochs_ran": len(history.history.get("loss", [])),
        "best_train_accuracy": max(history.history.get("accuracy", [0])),
        "best_validation_accuracy": max(history.history.get("val_accuracy", [0])),
        "test_loss": float(test_loss),
        "test_accuracy": float(test_accuracy),
        "target_accuracy": args.target_accuracy,
        "completed_at": datetime.now().isoformat(timespec="seconds"),
    }

    with open(report_path, "w", encoding="utf-8") as file:
        json.dump(report, file, indent=2)

    return report


def parse_args():
    parser = argparse.ArgumentParser(
        description="Train CNN, pseudo-NDVI CNN, and U-Net classifier crop disease models."
    )
    parser.add_argument(
        "--models",
        nargs="+",
        choices=sorted(MODEL_BUILDERS),
        default=["cnn", "ndvi", "unet"],
        help="Models to train.",
    )
    parser.add_argument("--epochs", type=int, default=DEFAULT_EPOCHS)
    parser.add_argument("--batch-size", type=int, default=DEFAULT_BATCH_SIZE)
    parser.add_argument("--image-size", type=int, nargs=2, default=list(IMG_SIZE))
    parser.add_argument("--validation-fraction", type=float, default=0.15)
    parser.add_argument("--learning-rate", type=float, default=1e-4)
    parser.add_argument("--patience", type=int, default=12)
    parser.add_argument("--target-accuracy", type=float, default=0.90)
    parser.add_argument("--dataset-dir", type=Path, default=DATASET_DIR)
    parser.add_argument(
        "--max-images-per-class",
        type=int,
        default=None,
        help="Debug option: limit images per class and split.",
    )
    return parser.parse_args()


def main():
    global tf
    args = parse_args()

    import tensorflow as tensorflow

    tf = tensorflow
    tf.keras.utils.set_random_seed(SEED)
    MODEL_DIR.mkdir(parents=True, exist_ok=True)

    if not args.dataset_dir.exists():
        raise FileNotFoundError(f"Dataset directory not found: {args.dataset_dir}")

    samples, class_names, class_to_index = discover_dataset(
        args.dataset_dir, args.max_images_per_class
    )

    if not samples["train"] or not samples["test"]:
        raise ValueError("Expected dataset to contain crop/train and crop/test image folders.")

    train_samples, validation_samples = split_train_validation(
        samples["train"], args.validation_fraction
    )

    with open(MODEL_DIR / "class_indices.json", "w", encoding="utf-8") as file:
        json.dump(class_to_index, file, indent=2)

    datasets = {
        "train": make_dataset(train_samples, args.batch_size, tuple(args.image_size), training=True),
        "validation": make_dataset(validation_samples, args.batch_size, tuple(args.image_size)),
        "test": make_dataset(samples["test"], args.batch_size, tuple(args.image_size)),
    }

    summary = {
        "num_classes": len(class_names),
        "class_indices": str(MODEL_DIR / "class_indices.json"),
        "counts": {
            "train": len(train_samples),
            "validation": len(validation_samples),
            "test": len(samples["test"]),
        },
        "reports": [],
    }

    print(json.dumps(summary["counts"], indent=2))
    print(f"Training {len(args.models)} model(s): {', '.join(args.models)}")

    for model_name in args.models:
        print(f"\n=== Training {model_name.upper()} ===")
        summary["reports"].append(train_one_model(model_name, datasets, len(class_names), args))

    with open(MODEL_DIR / "training_report_cnn_ndvi_unet.json", "w", encoding="utf-8") as file:
        json.dump(summary, file, indent=2)

    print("\nTraining complete.")
    print(json.dumps(summary["reports"], indent=2))


if __name__ == "__main__":
    main()

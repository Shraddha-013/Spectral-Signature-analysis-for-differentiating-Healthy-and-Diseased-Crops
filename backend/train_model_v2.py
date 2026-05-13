import tensorflow as tf
import json
from pathlib import Path
import sys

# =========================
# SAFE PATH HANDLING
# =========================
BASE_DIR = Path(__file__).resolve().parent

# 🔥 CHANGE THIS if your dataset is elsewhere
DATA_DIR = BASE_DIR / "dataset"

MODEL_DIR = BASE_DIR / "model"
MODEL_PATH = MODEL_DIR / "crop_disease_model.keras"
CLASS_INDEX_PATH = MODEL_DIR / "class_indices.json"

IMG_SIZE = (160, 160)
BATCH_SIZE = 32
EPOCHS = 15

# =========================
# CHECK DATASET EXISTS
# =========================
if not DATA_DIR.exists():
    print(f"\n❌ ERROR: Dataset folder not found at:\n{DATA_DIR}\n")
    print("👉 FIX:")
    print("1. Create folder named 'dataset'")
    print("2. Put your images inside like this:\n")
    print("dataset/")
    print(" ├── Corn___Common_Rust/")
    print(" ├── Corn___Gray_Leaf_Spot/")
    print(" ├── Corn___Northern_Leaf_Blight/")
    print(" └── Corn___Healthy/\n")
    sys.exit(1)

print("📂 Dataset found at:", DATA_DIR)

# =========================
# LOAD DATASET
# =========================
train_ds = tf.keras.preprocessing.image_dataset_from_directory(
    DATA_DIR,
    validation_split=0.2,
    subset="training",
    seed=123,
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE
)

val_ds = tf.keras.preprocessing.image_dataset_from_directory(
    DATA_DIR,
    validation_split=0.2,
    subset="validation",
    seed=123,
    image_size=IMG_SIZE,
    batch_size=BATCH_SIZE
)

class_names = train_ds.class_names
print("✅ Classes:", class_names)

# =========================
# SAVE CLASS INDICES
# =========================
MODEL_DIR.mkdir(parents=True, exist_ok=True)

class_indices = {name: idx for idx, name in enumerate(class_names)}

with open(CLASS_INDEX_PATH, "w") as f:
    json.dump(class_indices, f)

print("✅ Class indices saved")

# =========================
# NORMALIZATION
# =========================
def normalize(image, label):
    image = tf.cast(image, tf.float32)
    image = (image / 127.5) - 1
    return image, label

train_ds = train_ds.map(normalize)
val_ds = val_ds.map(normalize)

# =========================
# OPTIMIZATION
# =========================
AUTOTUNE = tf.data.AUTOTUNE

train_ds = train_ds.cache().shuffle(1000).prefetch(AUTOTUNE)
val_ds = val_ds.cache().prefetch(AUTOTUNE)

# =========================
# MODEL
# =========================
base_model = tf.keras.applications.MobileNetV2(
    input_shape=IMG_SIZE + (3,),
    include_top=False,
    weights="imagenet"
)

base_model.trainable = False

x = base_model.output
x = tf.keras.layers.GlobalAveragePooling2D()(x)
x = tf.keras.layers.BatchNormalization()(x)
x = tf.keras.layers.Dense(128, activation="relu")(x)
x = tf.keras.layers.Dropout(0.5)(x)

outputs = tf.keras.layers.Dense(len(class_names), activation="softmax")(x)

model = tf.keras.Model(inputs=base_model.input, outputs=outputs)

# =========================
# COMPILE
# =========================
model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=0.0001),
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

model.summary()

# =========================
# CALLBACKS
# =========================
callbacks = [
    tf.keras.callbacks.EarlyStopping(
        monitor="val_loss",
        patience=5,
        restore_best_weights=True
    ),
    tf.keras.callbacks.ModelCheckpoint(
        filepath=str(MODEL_PATH),
        monitor="val_accuracy",
        save_best_only=True
    )
]

# =========================
# TRAIN
# =========================
print("🚀 Training started...")

model.fit(
    train_ds,
    validation_data=val_ds,
    epochs=EPOCHS,
    callbacks=callbacks
)

# =========================
# FINE-TUNE
# =========================
print("🔧 Fine-tuning...")

base_model.trainable = True

for layer in base_model.layers[:100]:
    layer.trainable = False

model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-5),
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)

model.fit(train_ds, validation_data=val_ds, epochs=5)

# =========================
# SAVE
# =========================
model.save(MODEL_PATH)

print(f"\n✅ Model saved at: {MODEL_PATH}")

# =========================
# FINAL EVAL
# =========================
loss, acc = model.evaluate(val_ds)
print(f"🎯 Final Accuracy: {acc*100:.2f}%")

print("\n🎉 TRAINING COMPLETED SUCCESSFULLY!")
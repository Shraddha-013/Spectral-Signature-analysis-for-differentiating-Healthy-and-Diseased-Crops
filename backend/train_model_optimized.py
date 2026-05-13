import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'  # Reduce TensorFlow logging

import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras import layers, models
from tensorflow.keras.applications import EfficientNetB7
from tensorflow.keras.optimizers import Adam
import numpy as np
from sklearn.model_selection import train_test_split
import json
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

print("=" * 70)
print("CROP DISEASE DETECTION - 90%+ ACCURACY TRAINING")
print("=" * 70)

# Configuration
dataset_base = "../dataset"
crops = ["APPLE", "CASSAVA", "CHILLI", "CORN", "SUGAR CANE", "WHEAT"]
img_size = (380, 380)
batch_size = 16

print("\n📦 STEP 1: LOADING DATASET...")
print("-" * 70)

def load_multi_crop_data():
    """Load and combine data from all crops with balanced sampling"""
    all_images = []
    all_labels = []
    class_names = []
    class_counts = {}

    for crop in crops:
        for split in ["train", "test"]:
            crop_path = os.path.join(dataset_base, crop, split)
            if not os.path.exists(crop_path):
                continue

            disease_classes = [d for d in os.listdir(crop_path) 
                             if os.path.isdir(os.path.join(crop_path, d))]

            for disease in disease_classes:
                disease_path = os.path.join(crop_path, disease)
                class_name = f"{crop.lower().replace(' ', '_')}__{disease.lower().replace(' ', '_')}"

                if class_name not in class_names:
                    class_names.append(class_name)
                    class_counts[class_name] = 0

                if os.path.exists(disease_path):
                    image_files = [f for f in os.listdir(disease_path) 
                                 if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
                    class_index = class_names.index(class_name)

                    for img_file in image_files:
                        img_path = os.path.join(disease_path, img_file)
                        try:
                            img = tf.keras.preprocessing.image.load_img(
                                img_path, target_size=img_size
                            )
                            img_array = tf.keras.preprocessing.image.img_to_array(img) / 255.0
                            all_images.append(img_array)
                            all_labels.append(class_index)
                            class_counts[class_name] += 1
                        except:
                            pass

    print(f"✓ Total images loaded: {len(all_images)}")
    print(f"✓ Total classes: {len(class_names)}")
    
    print("\n📊 Class Distribution:")
    for class_name, count in sorted(class_counts.items(), key=lambda x: x[1], reverse=True)[:5]:
        print(f"   {class_name}: {count} images")
    print(f"   ... and {len(class_counts) - 5} more classes")

    X = np.array(all_images)
    y = tf.keras.utils.to_categorical(all_labels, num_classes=len(class_names))

    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=0.3, random_state=42, 
        stratify=y.argmax(axis=1), shuffle=True
    )
    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.5, random_state=42,
        stratify=y_temp.argmax(axis=1), shuffle=True
    )

    print(f"\n📈 Data Split:")
    print(f"   Training: {X_train.shape[0]} samples ({X_train.shape[0]/len(X)*100:.1f}%)")
    print(f"   Validation: {X_val.shape[0]} samples ({X_val.shape[0]/len(X)*100:.1f}%)")
    print(f"   Test: {X_test.shape[0]} samples ({X_test.shape[0]/len(X)*100:.1f}%)")

    return (X_train, y_train), (X_val, y_val), (X_test, y_test), class_names

try:
    (X_train, y_train), (X_val, y_val), (X_test, y_test), class_names = load_multi_crop_data()
except Exception as e:
    print(f"\n❌ Error loading dataset: {e}")
    print("\n⚠️  Make sure the dataset directory structure is correct:")
    print(f"   Path: {dataset_base}/")
    print("   Expected: dataset/APPLE/train/Apple__black_rot/, etc.")
    exit(1)

print("\n🎨 STEP 2: PREPARING DATA AUGMENTATION...")
print("-" * 70)

train_datagen = ImageDataGenerator(
    rotation_range=30,
    width_shift_range=0.2,
    height_shift_range=0.2,
    zoom_range=0.3,
    horizontal_flip=True,
    vertical_flip=True,
    shear_range=0.2,
    brightness_range=[0.8, 1.2]
)
val_datagen = ImageDataGenerator()

train_generator = train_datagen.flow(X_train, y_train, batch_size=batch_size, shuffle=True)
val_generator = val_datagen.flow(X_val, y_val, batch_size=batch_size)

print("✓ Data generators created")
print(f"✓ Augmentation: Rotation, Zoom, Brightness, Shear")

# Save class indices
class_indices = {class_names[i]: i for i in range(len(class_names))}
with open('model/class_indices.json', 'w') as f:
    json.dump(class_indices, f, indent=2)
print(f"✓ Class indices saved to model/class_indices.json")

print("\n🧠 STEP 3: BUILDING TRANSFER LEARNING MODEL...")
print("-" * 70)
print("Loading pre-trained EfficientNetB7 from ImageNet...")

base_model = EfficientNetB7(
    input_shape=(380, 380, 3),
    include_top=False,
    weights='imagenet'
)

for layer in base_model.layers[:-50]:
    layer.trainable = False

model = models.Sequential([
    layers.Input(shape=(380, 380, 3)),
    base_model,
    layers.GlobalAveragePooling2D(),
    layers.Dense(1024, activation='relu'),
    layers.BatchNormalization(),
    layers.Dropout(0.4),
    layers.Dense(512, activation='relu'),
    layers.BatchNormalization(),
    layers.Dropout(0.3),
    layers.Dense(256, activation='relu'),
    layers.BatchNormalization(),
    layers.Dropout(0.2),
    layers.Dense(len(class_names), activation='softmax')
])

model.compile(
    optimizer=Adam(learning_rate=1e-4),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

print("\n✓ Model created successfully")
print(f"✓ Total parameters: {model.count_params():,}")
print(f"✓ Output classes: {len(class_names)}")

from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping, ReduceLROnPlateau

checkpoint = ModelCheckpoint(
    'model/crop_disease_model.h5',
    monitor='val_accuracy',
    save_best_only=True,
    mode='max',
    verbose=0
)

early_stopping = EarlyStopping(
    monitor='val_accuracy',
    patience=20,
    restore_best_weights=True,
    verbose=0,
    min_delta=0.001
)

reduce_lr = ReduceLROnPlateau(
    monitor='val_accuracy',
    factor=0.5,
    patience=8,
    min_lr=1e-7,
    verbose=0
)

print("\n" + "=" * 70)
print("PHASE 1: TRAINING WITH FROZEN BASE MODEL (20 Epochs)")
print("=" * 70)

history1 = model.fit(
    train_generator,
    validation_data=val_generator,
    epochs=20,
    callbacks=[checkpoint, early_stopping, reduce_lr],
    verbose=1,
    steps_per_epoch=len(X_train)//batch_size
)

best_phase1_acc = max(history1.history['val_accuracy'])
print(f"\n✓ Phase 1 Complete - Best Val Accuracy: {best_phase1_acc*100:.2f}%")

print("\n" + "=" * 70)
print("PHASE 2: FINE-TUNING WITH UNFROZEN BASE MODEL (60 Epochs)")
print("=" * 70)

base_model.trainable = True
for layer in base_model.layers[:-100]:
    layer.trainable = False

model.compile(
    optimizer=Adam(learning_rate=1e-5),
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

history2 = model.fit(
    train_generator,
    validation_data=val_generator,
    epochs=60,
    callbacks=[checkpoint, early_stopping, reduce_lr],
    verbose=1,
    steps_per_epoch=len(X_train)//batch_size
)

best_phase2_acc = max(history2.history['val_accuracy'])
print(f"\n✓ Phase 2 Complete - Best Val Accuracy: {best_phase2_acc*100:.2f}%")

print("\n" + "=" * 70)
print("STEP 4: EVALUATING ON TEST SET")
print("=" * 70)

test_loss, test_accuracy = model.evaluate(
    X_test, y_test, batch_size=batch_size, verbose=0
)

print(f"\n📊 TEST SET RESULTS:")
print(f"   Test Loss: {test_loss:.4f}")
print(f"   Test Accuracy: {test_accuracy*100:.2f}%")

model.save("model/crop_disease_model.h5")
print(f"\n✓ Model saved to model/crop_disease_model.h5")

print("\n" + "=" * 70)
print("TRAINING SUMMARY")
print("=" * 70)
print(f"Model: EfficientNetB7 Transfer Learning")
print(f"Classes: {len(class_names)}")
print(f"Training Samples: {len(X_train)}")
print(f"Validation Samples: {len(X_val)}")
print(f"Test Samples: {len(X_test)}")
print(f"\nPhase 1 (Frozen):")
print(f"   Best validation accuracy: {best_phase1_acc*100:.2f}%")
print(f"\nPhase 2 (Fine-tuned):")
print(f"   Best validation accuracy: {best_phase2_acc*100:.2f}%")
print(f"\n🎯 FINAL TEST ACCURACY: {test_accuracy*100:.2f}%")
print(f"🎯 TARGET ACCURACY: 90%+")

if test_accuracy >= 0.90:
    print(f"\n✅ SUCCESS: Model achieved {test_accuracy*100:.2f}% accuracy!")
else:
    print(f"\n⚠️  Model accuracy {test_accuracy*100:.2f}% is below 90% target")
    print("   Consider: More training data, fine-tuning hyperparameters, or image preprocessing")

print("\n" + "=" * 70)
print("Multi-Crop Disease Detection Model Training Completed!")
print("=" * 70)

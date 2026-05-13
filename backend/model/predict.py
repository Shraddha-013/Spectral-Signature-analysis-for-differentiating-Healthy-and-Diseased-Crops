import json
from pathlib import Path

import numpy as np
import tensorflow as tf


MODEL_DIR = Path(__file__).resolve().parent
MODEL_PATHS = [
  MODEL_DIR / "crop_disease_model.keras",
  MODEL_DIR / "crop_disease_model.h5"
]
CLASS_INDEX_PATH = MODEL_DIR / "class_indices.json"
IMAGE_SIZE = (160, 160)
CROP_MISMATCH_MIN_CONFIDENCE = 35.0


model = None

for model_path in MODEL_PATHS:
  if not model_path.exists():
    continue

  try:
    model = tf.keras.models.load_model(model_path)
    print(f"Model loaded successfully from {model_path.name}")
    break
  except Exception as error:
    print(f"Model load failed for {model_path.name}:", error)

if model is None:
  print("No compatible model could be loaded.")
else:
  input_shape = getattr(model, "input_shape", None)

  if input_shape and len(input_shape) >= 4 and input_shape[1] and input_shape[2]:
    IMAGE_SIZE = (int(input_shape[1]), int(input_shape[2]))


try:
  with open(CLASS_INDEX_PATH, "r", encoding="utf-8") as file:
    class_indices = json.load(file)

  index_to_class = {int(value): key for key, value in class_indices.items()}
except Exception as error:
  print("Failed to load class indices:", error)
  index_to_class = {}


def normalize_crop_name(crop_name):
  return str(crop_name or "").strip().lower().replace(" ", "_")


def label_to_prediction(label, confidence):
  if "__" in label:
    crop_name, disease_name = label.split("__", 1)
  else:
    crop_name, disease_name = "unknown", label

  return {
    "crop": crop_name.upper(),
    "disease": disease_name.replace("_", " ").title(),
    "confidence": round(float(confidence) * 100, 2)
  }


def ranked_predictions(predictions, allowed_indices=None, top_k=3):
  results = []

  for index in predictions.argsort()[::-1]:
    if len(results) >= top_k:
      break

    if allowed_indices and index not in allowed_indices:
      continue

    label = index_to_class.get(int(index), "unknown")

    if label == "unknown":
      continue

    results.append(label_to_prediction(label, predictions[index]))

  return results


def preprocess_image(image):
  image = tf.convert_to_tensor(image)

  if image.shape[-1] != 3:
    raise ValueError("Image must have 3 channels (RGB)")

  image = tf.image.resize(image, IMAGE_SIZE)
  image = tf.cast(image, tf.float32)
  image = tf.keras.applications.mobilenet_v2.preprocess_input(image)
  return image


def predict_image(image_array, selected_crop=None, top_k=3):
  if model is None:
    return {"error": "Model not loaded"}

  try:
    image = preprocess_image(image_array)
    image = np.expand_dims(image, axis=0)
    predictions = model.predict(image, verbose=0)[0]
    overall_results = ranked_predictions(predictions, top_k=top_k)

    filtered_indices = set()
    selected_crop_key = normalize_crop_name(selected_crop)

    if selected_crop:
      crop_prefix = selected_crop_key + "__"

      for class_index, label in index_to_class.items():
        if label.startswith(crop_prefix):
          filtered_indices.add(class_index)

    if selected_crop_key and overall_results:
      detected_crop_key = normalize_crop_name(overall_results[0].get("crop"))
      detected_confidence = float(overall_results[0].get("confidence", 0))

      if (
        detected_crop_key
        and detected_crop_key != selected_crop_key
        and detected_confidence >= CROP_MISMATCH_MIN_CONFIDENCE
      ):
        return {
          "crop_mismatch": True,
          "message": (
            "This image does not seem to match the selected crop. "
            "Please select the correct crop type and try again."
          ),
          "selected_crop": selected_crop,
          "detected_crop": overall_results[0].get("crop"),
          "top_prediction": {
            "crop": str(selected_crop).upper(),
            "disease": "Crop mismatch",
            "confidence": detected_confidence
          },
          "all_predictions": overall_results[:top_k]
        }

    results = ranked_predictions(predictions, filtered_indices, top_k)

    if not results:
      results = [{
        "crop": "UNKNOWN",
        "disease": "No match found",
        "confidence": 0.0
      }]

    return {
      "top_prediction": results[0],
      "all_predictions": results[:top_k]
    }
  except Exception as error:
    return {"error": str(error)}


def predict_from_path(image_path):
  try:
    image = tf.io.read_file(str(image_path))
    image = tf.image.decode_image(image, channels=3)
    return predict_image(image)
  except Exception as error:
    return {"error": f"Invalid image file: {error}"}

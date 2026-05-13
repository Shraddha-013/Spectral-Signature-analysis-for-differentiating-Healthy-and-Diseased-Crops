import datetime
import io
import json
import os
import random
import re
import smtplib
import sys
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from functools import wraps
from pathlib import Path

import bcrypt
import jwt
import numpy as np
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image


BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "model"

load_dotenv(BASE_DIR / ".env")

sys.path.append(str(MODEL_DIR))

from database.db import STORAGE_BACKEND, predictions_collection, users_collection
from predict import predict_image


app = Flask(__name__)
CORS(app)

print(f"Storage backend ready: {STORAGE_BACKEND}")


JWT_SECRET = os.getenv("JWT_SECRET", "super-secret-key")
JWT_ALGORITHM = "HS256"
JWT_EXP_DELTA_SECONDS = int(os.getenv("JWT_EXP_DELTA_SECONDS", "3600"))
RESET_CODE_EXPIRY_MINUTES = int(os.getenv("RESET_CODE_EXPIRY_MINUTES", "10"))
LOGIN_OTP_EXPIRY_MINUTES = int(os.getenv("LOGIN_OTP_EXPIRY_MINUTES", "10"))
LEGACY_LOGIN_FIELDS = [
  "login_number",
  "login_otp",
  "login_otp_expires_at",
  "login_otp_sent_at"
]


def error_response(message, status_code=400):
  return jsonify({"error": message, "message": message}), status_code


def validate_email(email):
  return re.match(r"^[^@]+@[^@]+\.[^@]+$", email or "")


def validate_otp(code):
  return re.match(r"^\d{6}$", code or "")


def clean_env_value(value):
  if value is None:
    return ""

  cleaned_value = value.strip()

  if " #" in cleaned_value:
    cleaned_value = cleaned_value.split(" #", 1)[0].strip()

  return cleaned_value


def env_flag(name, default=False):
  raw_value = clean_env_value(os.getenv(name, ""))

  if not raw_value:
    return default

  return raw_value.lower() in {"1", "true", "yes", "on"}


def generate_jwt(user):
  payload = {
    "email": user["email"],
    "name": user.get("name"),
    "role": user.get("role", "user"),
    "exp": datetime.datetime.utcnow() + datetime.timedelta(seconds=JWT_EXP_DELTA_SECONDS)
  }
  return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_jwt(token):
  try:
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
  except Exception:
    return None


def token_required(route_handler):
  @wraps(route_handler)
  def wrapper(*args, **kwargs):
    auth_header = request.headers.get("Authorization", "").strip()
    token = auth_header.replace("Bearer ", "", 1).strip()

    if not token:
      return error_response("Authorization token required", 401)

    payload = decode_jwt(token)

    if not payload:
      return error_response("Invalid token", 401)

    request.user = payload
    return route_handler(*args, **kwargs)

  return wrapper


def sanitize_document(document):
  if not isinstance(document, dict):
    return document

  cleaned_document = dict(document)
  cleaned_document.pop("_id", None)
  return cleaned_document


def get_request_identity():
  auth_header = request.headers.get("Authorization", "").strip()

  if auth_header:
    token = auth_header.replace("Bearer ", "", 1).strip()
    payload = decode_jwt(token)

    if not payload:
      return None, None, error_response("Invalid token", 401)

    email = (payload.get("email") or "").lower()
    return email, payload, None

  json_payload = request.get_json(silent=True) or {}
  email = request.args.get("email") or request.form.get("email") or json_payload.get("email")

  if email:
    email = email.strip().lower()

    if not validate_email(email):
      return None, None, error_response("Invalid email", 400)

    return email, None, None

  return None, None, None


def normalize_confidence(*values):
  for value in values:
    try:
      numeric_value = float(value)
    except (TypeError, ValueError):
      continue

    percent_value = numeric_value * 100 if numeric_value <= 1 else numeric_value
    percent_value = max(0.0, min(100.0, percent_value))
    return round(percent_value / 100, 4), round(percent_value, 2)

  return 0.0, 0.0


def utc_now():
  return datetime.datetime.utcnow()


def iso_plus_minutes(minutes):
  return (utc_now() + datetime.timedelta(minutes=minutes)).isoformat()


def parse_iso_datetime(value):
  if not value:
    return None

  try:
    return datetime.datetime.fromisoformat(value)
  except Exception:
    return None


def is_expired(expires_at):
  expiry = parse_iso_datetime(expires_at)

  if not expiry:
    return True

  return utc_now() > expiry


def generate_otp():
  return f"{random.randint(0, 999999):06d}"


def send_auth_email(to_email, subject, body_lines):
  email_user = clean_env_value(os.getenv("EMAIL_USER"))
  email_pass = clean_env_value(os.getenv("EMAIL_PASS")).replace(" ", "")
  smtp_server = clean_env_value(os.getenv("SMTP_SERVER")) or "smtp.gmail.com"
  smtp_port = int(clean_env_value(os.getenv("SMTP_PORT")) or "587")
  smtp_use_tls = env_flag("SMTP_USE_TLS", True)

  if not email_user or not email_pass:
    return False, "Email service is not configured. Add EMAIL_USER and EMAIL_PASS in backend/.env."

  message = MIMEMultipart()
  message["From"] = email_user
  message["To"] = to_email
  message["Subject"] = subject
  message.attach(MIMEText("\n".join(body_lines), "plain"))

  try:
    server = smtplib.SMTP(smtp_server, smtp_port, timeout=20)

    if smtp_use_tls:
      server.starttls()

    server.login(email_user, email_pass)
    server.sendmail(email_user, to_email, message.as_string())
    server.quit()
    return True, ""
  except Exception as error:
    return False, f"Failed to send email: {error}"


def send_login_otp(email, otp):
  body_lines = [
    "Use this one-time password to log in to Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System.",
    "",
    f"Login OTP: {otp}",
    "",
    f"This OTP will expire in {LOGIN_OTP_EXPIRY_MINUTES} minutes.",
    "If you did not request this login, you can ignore this email."
  ]

  return send_auth_email(
    email,
    "Spectral Signature Login OTP",
    body_lines
  )


def send_reset_code(email, code):
  body_lines = [
    "Use this code to reset your Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System password.",
    "",
    f"Reset code: {code}",
    "",
    f"This code will expire in {RESET_CODE_EXPIRY_MINUTES} minutes."
  ]

  body_lines.append("If you did not request a password reset, you can ignore this email.")

  return send_auth_email(
    email,
    "Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System Password Reset Code",
    body_lines
  )


def update_user(email, fields_to_set=None, fields_to_unset=None):
  update_payload = {}

  if fields_to_set:
    update_payload["$set"] = fields_to_set

  if fields_to_unset:
    update_payload["$unset"] = {field: "" for field in fields_to_unset}

  if update_payload:
    users_collection.update_one({"email": email}, update_payload)


def clear_reset_code(email):
  update_user(
    email,
    fields_to_unset=[
      "reset_code",
      "reset_code_expires_at",
      "reset_code_sent_at"
    ]
  )


def clear_login_otp(email):
  update_user(
    email,
    fields_to_unset=[
      "login_otp",
      "login_otp_expires_at",
      "login_otp_sent_at"
    ]
  )


def build_login_response(user, message="Login successful!"):
  response_payload = {
    "message": message,
    "token": generate_jwt(user),
    "name": user.get("name"),
    "email": user.get("email"),
    "role": user.get("role", "user")
  }

  return jsonify(response_payload)


def load_disease_remedies():
  remedies_path = MODEL_DIR / "disease_remedies.json"

  try:
    return json.loads(remedies_path.read_text(encoding="utf-8"))
  except Exception:
    return {}


def get_history_records(email):
  records = predictions_collection.find({"email": email})

  if not isinstance(records, list):
    records = list(records)

  normalized_records = [sanitize_document(record) for record in records]
  normalized_records.sort(
    key=lambda item: item.get("timestamp") or item.get("date") or "",
    reverse=True
  )
  return normalized_records


def delete_history_records(email):
  result = predictions_collection.delete_many({"email": email})

  if hasattr(result, "deleted_count"):
    return result.deleted_count

  return int(result)


def build_solution_summary(treatment, prevention):
  for group in treatment or []:
    methods = group.get("methods") or []

    if methods:
      return methods[0]

  if prevention:
    return prevention[0]

  return ""


@app.route("/")
def home():
  return jsonify({
    "status": "Backend running perfectly!",
    "model": "Loaded",
    "db": STORAGE_BACKEND
  })


@app.route("/register", methods=["POST"])
def register():
  data = request.get_json(silent=True) or {}
  name = (data.get("name") or "").strip()
  email = (data.get("email") or "").strip().lower()
  password = data.get("password") or ""
  role = data.get("role") or "user"

  if not name or not email or not password:
    return error_response("All fields required")

  if not validate_email(email):
    return error_response("Invalid email")

  if users_collection.find_one({"email": email}):
    return error_response("User exists")

  hashed_password = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
  user_record = {
    "name": name,
    "email": email,
    "password": hashed_password,
    "role": role,
    "created_at": utc_now().isoformat()
  }
  mobile_number = (data.get("mobile_number") or "").strip()

  if mobile_number:
    user_record["mobile_number"] = mobile_number

  users_collection.insert_one(user_record)

  return jsonify({
    "message": "Registered successfully. Use your email and password to request a login OTP.",
    "email": email
  })


@app.route("/login", methods=["POST"])
def login():
  data = request.get_json(silent=True) or {}
  email = (data.get("email") or "").strip().lower()
  password = data.get("password") or ""
  otp = (data.get("otp") or "").strip()

  if not email or not password:
    return error_response("Email and password are required")

  user = sanitize_document(users_collection.find_one({"email": email}) or {})

  if not user or not bcrypt.checkpw(password.encode(), user["password"].encode()):
    return error_response("Invalid credentials", 401)

  if not otp:
    generated_otp = generate_otp()
    email_sent, delivery_error = send_login_otp(email, generated_otp)

    if not email_sent:
      return error_response(delivery_error, 500)

    update_user(
      email,
      fields_to_set={
        "login_otp": generated_otp,
        "login_otp_expires_at": iso_plus_minutes(LOGIN_OTP_EXPIRY_MINUTES),
        "login_otp_sent_at": utc_now().isoformat()
      },
      fields_to_unset=["login_number"]
    )

    return jsonify({
      "message": "OTP sent to your email.",
      "otp_required": True,
      "email": email
    })

  if not validate_otp(otp):
    return error_response("OTP must be a 6-digit number")

  stored_otp = str(user.get("login_otp") or "").strip()
  expires_at = user.get("login_otp_expires_at")

  if not stored_otp:
    return error_response("No active login OTP found. Request a new OTP.", 400)

  if is_expired(expires_at):
    clear_login_otp(email)
    return error_response("Login OTP has expired. Request a new OTP.", 400)

  if otp != stored_otp:
    return error_response("Invalid OTP", 401)

  update_user(email, fields_to_unset=LEGACY_LOGIN_FIELDS)
  return build_login_response(user)


@app.route("/forgot-password", methods=["POST"])
def forgot_password():
  data = request.get_json(silent=True) or {}
  email = (data.get("email") or "").strip().lower()

  if not email:
    return error_response("Email is required")

  if not validate_email(email):
    return error_response("Invalid email")

  user = sanitize_document(users_collection.find_one({"email": email}) or {})

  if not user:
    return error_response("No account found with this email", 404)

  reset_code = generate_otp()
  email_sent, delivery_error = send_reset_code(email, reset_code)

  if not email_sent:
    return error_response(delivery_error, 500)

  update_user(
    email,
    fields_to_set={
      "reset_code": reset_code,
      "reset_code_expires_at": iso_plus_minutes(RESET_CODE_EXPIRY_MINUTES),
      "reset_code_sent_at": utc_now().isoformat()
    }
  )

  return jsonify({
    "message": "Reset code sent to your email.",
    "email": email
  })


@app.route("/reset-password", methods=["POST"])
def reset_password():
  data = request.get_json(silent=True) or {}
  email = (data.get("email") or "").strip().lower()
  code = (data.get("code") or "").strip()
  new_password = data.get("new_password") or ""

  if not email or not code or not new_password:
    return error_response("Email, code, and new password are required")

  if len(new_password) < 6:
    return error_response("Password must be at least 6 characters long")

  user = sanitize_document(users_collection.find_one({"email": email}) or {})

  if not user:
    return error_response("No account found with this email", 404)

  stored_code = user.get("reset_code")
  expires_at = user.get("reset_code_expires_at")

  if not stored_code:
    return error_response("No active reset code found. Request a new one.", 400)

  if is_expired(expires_at):
    clear_reset_code(email)
    return error_response("Reset code has expired. Request a new one.", 400)

  if code != stored_code:
    return error_response("Invalid reset code", 401)

  hashed_password = bcrypt.hashpw(new_password.encode(), bcrypt.gensalt()).decode()
  update_user(
    email,
    fields_to_set={"password": hashed_password},
    fields_to_unset=[
      "reset_code",
      "reset_code_expires_at",
      "reset_code_sent_at",
      *LEGACY_LOGIN_FIELDS
    ]
  )

  return jsonify({"message": "Password reset successfully!"})


@app.route("/predict", methods=["POST"])
def predict():
  remedies_db = load_disease_remedies()
  user_email, _, identity_error = get_request_identity()

  if identity_error:
    return identity_error

  if "image" not in request.files:
    return error_response("No image", 400)

  file = request.files["image"]

  if file.filename == "":
    return error_response("No file", 400)

  crop = request.form.get("crop")

  try:
    image_bytes = file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image_array = np.array(image)

    prediction_result = predict_image(image_array, selected_crop=crop)

    if prediction_result.get("error"):
      return error_response(prediction_result["error"], 500)

    is_crop_mismatch = bool(prediction_result.get("crop_mismatch"))
    top_prediction = prediction_result.get("top_prediction") or {
      "crop": "UNKNOWN",
      "disease": "No detection",
      "confidence": 0
    }

    _, confidence_percent = normalize_confidence(top_prediction.get("confidence"))
    disease_key = (
      f"{str(top_prediction.get('crop', 'unknown')).lower().replace(' ', '_')}"
      f"__{str(top_prediction.get('disease', 'unknown')).lower().replace(' ', '_')}"
    )
    remedies = remedies_db.get(disease_key, {})
    timestamp = utc_now().isoformat()
    accuracy_status = (
      "HIGH" if confidence_percent >= 90 else
      "MEDIUM" if confidence_percent >= 70 else
      "LOW"
    )

    response_payload = {
      "timestamp": timestamp,
      "prediction": {
        **top_prediction,
        "confidence": confidence_percent,
        "confidence_percentage": confidence_percent
      },
      "all_predictions": prediction_result.get("all_predictions", []),
      "disease_info": remedies,
      "treatment": remedies.get("treatment", []),
      "prevention": remedies.get("prevention", []),
      "accuracy_status": accuracy_status,
      "saved_to_history": bool(user_email) and not is_crop_mismatch,
      "crop_mismatch": is_crop_mismatch,
      "message": prediction_result.get("message"),
      "selected_crop": prediction_result.get("selected_crop", crop),
      "detected_crop": prediction_result.get("detected_crop")
    }

    if user_email and not is_crop_mismatch:
      confidence_fraction, normalized_percent = normalize_confidence(
        response_payload["prediction"].get("confidence_percentage"),
        response_payload["prediction"].get("confidence")
      )
      predictions_collection.insert_one({
        "email": user_email,
        "prediction": (
          f"{response_payload['prediction'].get('crop', 'Unknown')} - "
          f"{response_payload['prediction'].get('disease', 'Unknown')}"
        ),
        "crop": response_payload["prediction"].get("crop", "Unknown"),
        "disease": response_payload["prediction"].get("disease", "Unknown"),
        "confidence": confidence_fraction,
        "confidence_percentage": normalized_percent,
        "accuracy_status": accuracy_status,
        "date": timestamp,
        "timestamp": timestamp,
        "selected_crop": crop,
        "disease_info": response_payload["disease_info"],
        "treatment": response_payload["treatment"],
        "prevention": response_payload["prevention"],
        "all_predictions": response_payload["all_predictions"],
        "solutions": {
          "english": build_solution_summary(
            response_payload["treatment"],
            response_payload["prevention"]
          )
        }
      })

    return jsonify(response_payload)
  except Exception as error:
    return error_response(str(error), 500)


@app.route("/history", methods=["GET"])
def history():
  email, _, identity_error = get_request_identity()

  if identity_error:
    return identity_error

  if not email:
    return error_response("Email required", 400)

  history_records = get_history_records(email)[:50]

  return jsonify({
    "history": history_records,
    "predictions": history_records,
    "totalChecked": len(history_records)
  })


@app.route("/history/clear", methods=["POST"])
def clear_history():
  email, _, identity_error = get_request_identity()

  if identity_error:
    return identity_error

  if not email:
    return error_response("Email required", 400)

  deleted_count = delete_history_records(email)

  return jsonify({
    "message": "History cleared successfully!",
    "deletedCount": deleted_count,
    "totalChecked": 0
  })


if __name__ == "__main__":
  app.run(debug=True, port=5000)

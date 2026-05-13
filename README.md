# Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System

## Overview
Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System is a crop disease detection system with a React frontend, a Flask backend, and a TensorFlow model for image-based crop diagnosis.

## What was improved
- Passwords are now hashed with `bcrypt`.
- Email and MongoDB configuration are loaded from environment variables.
- JWT-based tokens are issued after 2FA verification.
- Registration allows any valid email, not just Gmail.
- History endpoints require an authenticated token.
- Prediction results are stored with structured `crop`/`disease` fields.
- Added password recovery endpoints.
- Documentation, env examples, and ignore rules were added.

## Backend Setup
1. Install Python dependencies:
   ```bash
   python --version
   python -m pip install -r requirements.txt
   ```
   Use Python 3.10, 3.11, or 3.12 for TensorFlow training. Python 3.13 is not supported by this repo's training scripts yet.
2. Copy the example env file and fill in your secrets:
   ```bash
   cp backend/.env.example backend/.env
   ```
3. Set your actual `EMAIL_USER` and `EMAIL_PASS` in `backend/.env`.
4. Start the backend:
   ```bash
   python backend/app.py
   ```

## Frontend Setup
1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the development server:
   ```bash
   npm start
   ```
3. The frontend proxy is configured to `http://127.0.0.1:5000`.

## Environment Variables
Use `backend/.env.example` to configure:
- `EMAIL_USER`
- `EMAIL_PASS`
- `SMTP_SERVER`
- `SMTP_PORT`
- `SMTP_USE_TLS`
- `MONGO_URI`
- `MONGO_DB`
- `JWT_SECRET`
- `JWT_EXP_DELTA_SECONDS`

## Notes
- Do not commit the real `backend/.env` file with secrets.
- For production, set a strong `JWT_SECRET` and use a managed database.
- Use Docker or a cloud deployment model for scaling.

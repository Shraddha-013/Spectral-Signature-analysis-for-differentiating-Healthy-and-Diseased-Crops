# OTP Login Setup

## Login Flow

The app now uses an email OTP for login instead of a permanent 6-digit code.

- User enters email and password
- Backend sends a fresh 6-digit OTP to the registered email address
- User enters that OTP to complete login
- OTP expires after the configured time window

## Registration

- New users register with name, email, and password
- No permanent login number is created or stored
- Users request a new OTP whenever they sign in

## Password Reset

Forgot-password continues to use email recovery with a separate reset code.

Keep these values in `backend/.env`:

```text
EMAIL_USER=your-email@example.com
EMAIL_PASS=your-email-app-password
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USE_TLS=True
LOGIN_OTP_EXPIRY_MINUTES=10
RESET_CODE_EXPIRY_MINUTES=10
```

## Security Notes

- Never commit real email credentials to version control
- OTPs should expire quickly and be cleared after successful use
- Restart the backend after changing `.env`

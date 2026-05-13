import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpRequired, setOtpRequired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!location.state?.registeredEmail) {
      return;
    }

    setEmail(location.state?.registeredEmail || "");
    setStatusMessage("Registration successful. Enter your password to receive a login OTP.");
  }, [location.state]);

  const handleLogin = async (event) => {
    event.preventDefault();

    setLoading(true);
    setErrorMessage("");
    setStatusMessage("");

    try {
      const response = await axios.post("/login", {
        email,
        password,
        otp: otpRequired ? otp : undefined
      });

      if (response.data?.otp_required) {
        setOtpRequired(true);
        setStatusMessage(response.data.message || "OTP sent to your email.");
        return;
      }

      localStorage.setItem("currentUser", JSON.stringify(response.data));
      navigate("/dashboard");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Login to Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System</h2>
        <p className="login-subtitle">
          {otpRequired
            ? "Enter the 6-digit OTP sent to your email to finish logging in."
            : "Enter your email and password to receive a one-time password."}
        </p>
        {!otpRequired && (
          <p className="login-hint">
            A fresh OTP is emailed each time you sign in.
          </p>
        )}

        {statusMessage && <p className="status-message">{statusMessage}</p>}
        {errorMessage && <p className="error-message">{errorMessage}</p>}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              disabled={loading || otpRequired}
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={loading || otpRequired}
            />
          </div>

          {otpRequired && (
            <div className="input-group">
              <label>OTP</label>
              <input
                type="text"
                placeholder="Enter your 6-digit OTP"
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                maxLength="6"
                required
                disabled={loading}
              />
            </div>
          )}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Please wait..." : otpRequired ? "Verify OTP" : "Send OTP"}
          </button>
        </form>

        {otpRequired && (
          <div className="auth-link-row">
            <span
              className="secondary-link"
              onClick={() => {
                setOtp("");
                setOtpRequired(false);
                setStatusMessage("");
                setErrorMessage("");
              }}
            >
              Use a different password or request a new OTP
            </span>
          </div>
        )}

        <div className="auth-link-row">
          <span className="secondary-link" onClick={() => navigate("/reset-password")}>
            Forgot password?
          </span>
        </div>

        <p className="register-link">
          Don't have an account?{" "}
          <span onClick={() => navigate("/register")}>Register here</span>
        </p>
      </div>
    </div>
  );
}

export default Login;

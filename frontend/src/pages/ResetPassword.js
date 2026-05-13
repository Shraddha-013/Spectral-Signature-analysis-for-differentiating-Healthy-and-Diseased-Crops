import React, { useState } from "react";
import "./login.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function ResetPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: email, 2: verify code, 3: new password
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Step 1: Send reset code to email
  const handleSendCode = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (!email) {
      setErrorMsg("Please enter your registered email.");
      setLoading(false);
      return;
    }

    try {
      console.log("Sending reset code request for email:", email);
      const res = await axios.post("/forgot-password", { email });
      console.log("Reset code response:", res.data);
      
      alert("Reset code sent to your email. Check your inbox.");
      setStep(2); // Move to code verification step
    } catch (err) {
      console.error("Reset code error:", err.response?.data);
      const errMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to send reset code. Please try again.";
      setErrorMsg(errMsg);
      alert(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify code and set new password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (!resetCode || !newPassword || !confirmPassword) {
      setErrorMsg("All fields are required.");
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      setLoading(false);
      return;
    }

    try {
      console.log("Submitting reset password request:", { email, code: resetCode });
      const res = await axios.post("/reset-password", {
        email,
        code: resetCode,
        new_password: newPassword
      });
      console.log("Reset password response:", res.data);
      
      alert("Password reset successfully! You can now login with your new password.");
      navigate("/login");
    } catch (err) {
      console.error("Reset password error:", err.response?.data);
      const errMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Failed to reset password. Please try again.";
      setErrorMsg(errMsg);
      alert(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Forgot Password?</h2>
        <p className="login-subtitle">We'll help you reset your password</p>

        {errorMsg && (
          <div style={{
            backgroundColor: "#ffe5e5",
            color: "#d32f2f",
            padding: "10px",
            borderRadius: "5px",
            marginBottom: "15px",
            fontSize: "14px"
          }}>
            {errorMsg}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleSendCode}>
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                disabled
                style={{ backgroundColor: "#f0f0f0", cursor: "not-allowed" }}
              />
            </div>

            <div className="input-group">
              <label>Reset Code</label>
              <input
                type="text"
                placeholder="Enter the 6-digit code from your email"
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value.toUpperCase())}
                maxLength="6"
                required
                disabled={loading}
              />
            </div>

            <div className="input-group">
              <label>New Password</label>
              <input
                type="password"
                placeholder="Enter a new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div className="input-group">
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "Resetting..." : "Reset Password"}
            </button>

            <p style={{ marginTop: "15px", textAlign: "center", fontSize: "14px" }}>
              Didn't receive the code?{" "}
              <span
                onClick={() => {
                  setStep(1);
                  setResetCode("");
                  setNewPassword("");
                  setConfirmPassword("");
                  setErrorMsg("");
                }}
                style={{ cursor: "pointer", color: "#007bff", fontWeight: "bold" }}
              >
                Try again
              </span>
            </p>
          </form>
        )}

        <p className="register-link" style={{ marginTop: "20px" }}>
          <span
            onClick={() => navigate("/login")}
            style={{ cursor: "pointer", color: "#007bff" }}
          >
            Back to login
          </span>
        </p>
      </div>
    </div>
  );
}

export default ResetPassword;

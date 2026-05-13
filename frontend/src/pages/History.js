import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./dashboard.css";

const PROJECT_NAME = "Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System";

const normalizeConfidence = (value) => {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return "0.00%";
  }

  const percentValue = numericValue <= 1 ? numericValue * 100 : numericValue;
  return `${percentValue.toFixed(2)}%`;
};

function History() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [totalChecked, setTotalChecked] = useState(0);

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));

    if (!currentUser) {
      navigate("/login");
      return;
    }

    setUser(currentUser);
  }, [navigate]);

  useEffect(() => {
    if (!user) {
      return;
    }

    const loadHistory = async () => {
      try {
        const response = await fetch("/history", {
          headers: user.token
            ? {
                Authorization: `Bearer ${user.token}`
              }
            : {}
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load history");
        }

        const records = data.history || data.predictions || [];
        setHistory(records);
        setTotalChecked(data.totalChecked ?? records.length);
      } catch (error) {
        console.error("Failed to load history:", error);
      }
    };

    loadHistory();
  }, [user]);

  const handleClearHistory = async () => {
    if (!user) {
      return;
    }

    if (!window.confirm("Clear all history for this user?")) {
      return;
    }

    try {
      const response = await fetch("/history/clear", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(user.token
            ? { Authorization: `Bearer ${user.token}` }
            : {})
        },
        body: JSON.stringify(user.token ? {} : { email: user.email })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to clear history");
      }

      setHistory([]);
      setTotalChecked(0);
    } catch (error) {
      console.error("Failed to clear history", error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <button className="secondary-btn" onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </button>
        <h2>History Details</h2>
      </div>

      <div className="history-section">
        <p>{PROJECT_NAME}</p>
        <p>Total crops checked: {totalChecked}</p>
        <button className="clear-history-btn" onClick={handleClearHistory}>
          Clear History
        </button>

        {history.length === 0 ? (
          <p>No history available.</p>
        ) : (
          <div className="history-list">
            {history.map((item, index) => (
              <div className="history-item" key={`${item.timestamp || item.date}-${index}`}>
                <strong>{item.crop} - {item.disease}</strong> -{" "}
                {normalizeConfidence(item.confidence_percentage ?? item.confidence)}
                <br />
                {item.date || item.timestamp}
                <br />
                <p>{item.solutions?.english}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dashboard-footer">
        <p>© 2026 {PROJECT_NAME}</p>
      </div>
    </div>
  );
}

export default History;

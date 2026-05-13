import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sahayaka from "./Sahayaka";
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

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);
  const [totalChecked, setTotalChecked] = useState(0);
  const [showChatbot, setShowChatbot] = useState(false);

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

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>User Dashboard</h2>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="welcome-section">
        <h2>Welcome {user?.name}</h2>
        <p>{PROJECT_NAME}</p>
      </div>

      <div className="dashboard-cards">
        <div className="card">
          <h3>Upload Image</h3>
          <p>Upload crop leaf image for disease detection</p>
          <button onClick={() => navigate("/upload")}>Upload</button>
        </div>

        <div className="card">
          <h3>View Results</h3>
          <p>Check prediction results and analysis</p>
          <button onClick={() => navigate("/result")}>View Results</button>
        </div>
      </div>

      <div className="history-section">
        <h3>History</h3>
        <p>Total crops checked: {totalChecked}</p>
        <div className="history-actions">
          <button className="clear-history-btn" onClick={handleClearHistory}>
            Clear History
          </button>
          <button className="view-history-btn" onClick={() => navigate("/history")}>
            View Details
          </button>
        </div>

        {history.length === 0 ? (
          <p>No history yet. Upload an image to start checking.</p>
        ) : (
          <div className="history-list">
            {history.slice(0, 5).map((item, index) => (
              <div className="history-item" key={`${item.timestamp || item.date}-${index}`}>
                <strong>{item.prediction || `${item.crop} - ${item.disease}`}</strong>{" "}
                ({normalizeConfidence(item.confidence_percentage ?? item.confidence)})
                <br />
                {item.date || item.timestamp}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dashboard-footer">
        <p>© 2026 {PROJECT_NAME}</p>
      </div>

      <div className="chatbot-icon" onClick={() => setShowChatbot(true)}>
        <span role="img" aria-label="AI assistant">🤖</span>
      </div>

      {showChatbot && (
        <div className="chatbot-modal-overlay" onClick={() => setShowChatbot(false)}>
          <div className="chatbot-modal" onClick={(event) => event.stopPropagation()}>
            <Sahayaka onClose={() => setShowChatbot(false)} />
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;

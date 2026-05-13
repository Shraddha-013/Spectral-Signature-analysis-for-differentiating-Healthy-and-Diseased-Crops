import React from "react";
import "./home.css";
import { useNavigate } from "react-router-dom";

function Home() {

  const navigate = useNavigate();

  return (
    <div className="home-container">

      <div className="home-card">

        <h1 className="home-title">
          Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System
        </h1>

        <p className="home-description">
          Detect crop diseases using advanced spectral image analysis 
          and machine learning models. Upload leaf images and get 
          instant disease prediction.
        </p>

        <div className="home-buttons">

          <button 
            className="login-btn"
            onClick={()=>navigate("/login")}
          >
            Login
          </button>

          <button 
            className="register-btn"
            onClick={()=>navigate("/register")}
          >
            Register
          </button>

        </div>

      </div>

    </div>
  );
}

export default Home;

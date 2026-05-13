import React from "react";
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav style={{ padding: "15px", background: "#2e7d32", color: "white" }}>
      <h2>Spectral Signature Analysis for Differentiating Healthy and Diseased Crops System</h2>

      <Link to="/dashboard" style={{ margin: "10px", color: "white" }}>
        Dashboard
      </Link>

      <Link to="/upload" style={{ margin: "10px", color: "white" }}>
        Upload Image
      </Link>

      <Link to="/" style={{ margin: "10px", color: "white" }}>
        Logout
      </Link>
    </nav>
  );
}

export default Navbar;

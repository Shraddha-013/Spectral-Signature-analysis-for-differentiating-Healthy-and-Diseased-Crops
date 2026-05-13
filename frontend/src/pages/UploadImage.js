import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./uploadimage.css";

function UploadImage() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [selectedCrop, setSelectedCrop] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const crops = [
    { id: "apple", name: "Apple", label: "Apple" },
    { id: "cassava", name: "Cassava", label: "Cassava" },
    { id: "chilli", name: "Chilli", label: "Chilli" },
    { id: "corn", name: "Corn", label: "Corn" },
    { id: "sugar_cane", name: "Sugar Cane", label: "Sugar Cane" },
    { id: "wheat", name: "Wheat", label: "Wheat" }
  ];

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => resolve(reader.result);
      reader.onerror = () =>
        reject(new Error("Failed to read the selected image"));
      reader.readAsDataURL(file);
    });

  const handleImageChange = async (event) => {
    const file = event.target.files[0];

    setImage(file || null);

    if (!file) {
      setPreview(null);
      return;
    }

    try {
      const previewUrl = await readFileAsDataUrl(file);
      setPreview(previewUrl);
    } catch (error) {
      console.error("Preview error:", error);
      setPreview(null);
      alert("Unable to preview the selected image.");
    }
  };

  const handleUpload = async () => {
    if (!image) {
      alert("Please upload an image");
      return;
    }

    if (!selectedCrop) {
      alert("Please select a crop type");
      return;
    }

    setLoading(true);

    try {
      const currentUser = JSON.parse(localStorage.getItem("currentUser"));
      const formData = new FormData();
      formData.append("image", image);
      formData.append("crop", selectedCrop);

      if (currentUser) {
        formData.append("email", currentUser.email);
      }

      const config = currentUser?.token
        ? {
            headers: {
              Authorization: `Bearer ${currentUser.token}`
            }
          }
        : {};

      const response = await axios.post("/predict", formData, config);
      const prediction = response.data.prediction || {};
      const normalizedConfidence =
        typeof prediction.confidence === "number"
          ? prediction.confidence <= 1
            ? prediction.confidence * 100
            : prediction.confidence
          : 0;

      const resultData = {
        ...response.data,
        prediction: {
          ...prediction,
          confidence: normalizedConfidence,
          confidence_percentage:
            prediction.confidence_percentage ?? normalizedConfidence
        },
        image: preview,
        confidence: normalizedConfidence,
        confidence_percentage:
          prediction.confidence_percentage ?? normalizedConfidence,
        selected_crop: selectedCrop,
        timestamp: response.data.timestamp || new Date().toISOString()
      };

      try {
        localStorage.setItem("result", JSON.stringify(resultData));
      } catch (storageError) {
        console.warn(
          "Failed to store preview image in localStorage:",
          storageError
        );

        localStorage.setItem(
          "result",
          JSON.stringify({
            ...resultData,
            image: null
          })
        );
      }

      navigate("/result", { state: { result: resultData } });
    } catch (error) {
      console.error("Prediction error:", error);
      alert(
        "Prediction failed: " +
          (error.response?.data?.error || "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-container">
      <div className="upload-card">
        <h2>Upload Crop Image</h2>
        <p className="subtitle">
          Select crop type, upload an image, and detect disease using AI
        </p>

        <div className="crop-selector">
          <label className="crop-label">Select Crop Type:</label>
          <div className="crop-buttons">
            {crops.map((crop) => (
              <button
                key={crop.id}
                className={`crop-btn ${selectedCrop === crop.label ? "active" : ""}`}
                onClick={() => setSelectedCrop(crop.label)}
                type="button"
              >
                {crop.name}
              </button>
            ))}
          </div>
        </div>

        <label className="upload-box">
          <input type="file" accept="image/*" onChange={handleImageChange} />

          {preview ? (
            <img src={preview} alt="Preview" />
          ) : (
            <div className="upload-text">
              <p>Drag & Drop Image</p>
              <span>or Click to Browse</span>
            </div>
          )}
        </label>

        <div className="upload-buttons">
          <button
            className="upload-btn"
            onClick={handleUpload}
            disabled={loading || !selectedCrop}
            type="button"
          >
            {loading ? "Detecting..." : "Detect Disease"}
          </button>

          <button
            className="dashboard-btn"
            onClick={() => navigate("/dashboard")}
            disabled={loading}
            type="button"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default UploadImage;

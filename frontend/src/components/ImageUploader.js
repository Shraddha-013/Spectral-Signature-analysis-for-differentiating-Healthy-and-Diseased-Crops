import React, { useState } from "react";
import axios from "axios";

function ImageUploader({ setResult }) {
  const [image, setImage] = useState(null);

  const uploadImage = async () => {
    const formData = new FormData();
    formData.append("image", image);

    const response = await axios.post(
      "http://127.0.0.1:5000/predict",
      formData
    );

    setResult(response.data);
  };

  return (
    <div>
      <input
        type="file"
        onChange={(e) => setImage(e.target.files[0])}
      />

      <button onClick={uploadImage}>
        Detect Crop Disease
      </button>
    </div>
  );
}

export default ImageUploader;
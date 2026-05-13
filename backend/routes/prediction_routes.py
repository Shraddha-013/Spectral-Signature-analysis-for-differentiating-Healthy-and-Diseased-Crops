from flask import request, jsonify
import os
import json
from model.predict import predict_image, get_all_predictions
from visualization.graph_visualizer import GraphVisualizer
from datetime import datetime

def load_disease_remedies():
    """Load disease remedies database"""
    try:
        with open('model/disease_remedies.json', 'r') as f:
            return json.load(f)
    except Exception as e:
        print(f"Error loading disease remedies: {e}")
        return {}

def get_disease_prescription(crop, disease, remedies_db):
    """Get prescription and treatment for disease"""
    key = f"{crop.lower().replace(' ', '_')}__{disease.lower().replace(' ', '_')}"
    return remedies_db.get(key, {})

def predict_crop():
    """Enhanced multi-crop disease prediction endpoint with prescriptions and graphs"""
    
    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400

    # Get optional crop parameter
    selected_crop = request.form.get("crop", None)

    # Create uploads folder if not exists
    upload_folder = "uploads"
    if not os.path.exists(upload_folder):
        os.makedirs(upload_folder)

    filepath = os.path.join(upload_folder, file.filename)
    file.save(filepath)

    try:
        # Load disease remedies database
        remedies_db = load_disease_remedies()
        
        # Make prediction
        if selected_crop:
            crop, disease, confidence = predict_image(filepath, selected_crop=selected_crop)
        else:
            crop, disease, confidence = predict_image(filepath)

        # Get detailed predictions
        all_predictions = get_all_predictions(filepath)

        # Get disease prescription and treatment
        disease_key = f"{crop.lower().replace(' ', '_')}__{disease.lower().replace(' ', '_')}"
        prescription = remedies_db.get(disease_key, {
            "disease_name": disease,
            "crop": crop,
            "treatment": [{"type": "Unknown", "methods": ["Consult agricultural expert"]}],
            "prevention": ["Maintain field sanitation"]
        })

        # Generate visualizations
        try:
            # Confidence chart
            confidence_chart = GraphVisualizer.confidence_bar_chart(all_predictions)
            
            # Severity gauge
            severity_gauge = GraphVisualizer.disease_severity_gauge(disease, confidence)
            
            # Multi-crop comparison
            crop_comparison = GraphVisualizer.multi_crop_comparison(all_predictions)
            
            # Treatment timeline
            treatment_timeline = GraphVisualizer.treatment_timeline(prescription)
        except Exception as viz_error:
            print(f"Visualization error: {viz_error}")
            confidence_chart = None
            severity_gauge = None
            crop_comparison = None
            treatment_timeline = None

        # Prepare comprehensive result
        result = {
            "timestamp": datetime.now().isoformat(),
            "prediction": {
                "crop": crop,
                "disease": disease,
                "confidence": round(confidence, 4),
                "confidence_percentage": round(confidence * 100, 2)
            },
            "disease_info": {
                "disease_name": prescription.get("disease_name", disease),
                "crop": prescription.get("crop", crop),
                "severity": prescription.get("severity", "Unknown"),
                "symptoms": prescription.get("symptoms", []),
                "causes": prescription.get("causes", "Unknown"),
                "optimal_conditions": prescription.get("optimal_conditions", "N/A"),
                "yield_impact": prescription.get("yield_impact", "N/A")
            },
            "treatment": prescription.get("treatment", []),
            "prevention": prescription.get("prevention", []),
            "all_predictions": all_predictions,
            "visualizations": {
                "confidence_chart": confidence_chart,
                "severity_gauge": severity_gauge,
                "crop_comparison": crop_comparison,
                "treatment_timeline": treatment_timeline
            },
            "upload_path": filepath,
            "accuracy_status": "HIGH" if confidence >= 0.90 else "MEDIUM" if confidence >= 0.70 else "LOW"
        }

        return jsonify(result)

    except Exception as e:
        return jsonify({"error": f"Prediction failed: {str(e)}"}), 500

def batch_predict():
    """Batch prediction for multiple images"""
    if "images" not in request.files:
        return jsonify({"error": "No images uploaded"}), 400

    files = request.files.getlist("images")
    crop_filter = request.form.get("crop", None)

    if not files:
        return jsonify({"error": "No files selected"}), 400

    try:
        remedies_db = load_disease_remedies()
        results = []

        for file in files:
            if file.filename == "":
                continue

            upload_folder = "uploads"
            os.makedirs(upload_folder, exist_ok=True)
            filepath = os.path.join(upload_folder, file.filename)
            file.save(filepath)

            try:
                crop, disease, confidence = predict_image(filepath, selected_crop=crop_filter)
                disease_key = f"{crop.lower().replace(' ', '_')}__{disease.lower().replace(' ', '_')}"
                prescription = remedies_db.get(disease_key, {})

                result_item = {
                    "filename": file.filename,
                    "crop": crop,
                    "disease": disease,
                    "confidence": round(confidence, 4),
                    "disease_info": prescription.get("disease_name", disease),
                    "treatment_methods": [t.get("type", "Unknown") for t in prescription.get("treatment", [])]
                }
                results.append(result_item)
            except Exception as e:
                results.append({
                    "filename": file.filename,
                    "error": str(e)
                })

        return jsonify({
            "total_predictions": len(results),
            "results": results
        })

    except Exception as e:
        return jsonify({"error": f"Batch prediction failed: {str(e)}"}), 500
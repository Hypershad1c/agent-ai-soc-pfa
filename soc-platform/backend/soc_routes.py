from flask import Blueprint, request, jsonify
import logging
from model_service import (
    predict_alert,
    predict_with_all_models,
    calculate_cvss,
    get_mitre_techniques,
    get_models_info
)

soc_bp = Blueprint("soc", __name__)
logger = logging.getLogger(__name__)

@soc_bp.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No input data"}), 400

    features = data.get("features", data)
    model_type = data.get("model_type", "soc_rf_model")

    # Appel au service
    result = predict_alert(features, model_type)
    return jsonify(result)

@soc_bp.route("/predict/all", methods=["POST"])
def predict_all():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No input data"}), 400

    features = data.get("features", data)
    result = predict_with_all_models(features)
    return jsonify(result)

@soc_bp.route("/models/info", methods=["GET"])
def models_info():
    return jsonify(get_models_info())

@soc_bp.route("/cvss", methods=["POST"])
def cvss():
    data = request.get_json()
    return jsonify(calculate_cvss(data))

@soc_bp.route("/mitre", methods=["GET"])
def mitre():
    return jsonify(get_mitre_techniques())

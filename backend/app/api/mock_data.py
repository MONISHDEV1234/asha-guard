from flask import Blueprint, jsonify
import random

mock_bp = Blueprint('mock', __name__)

@mock_bp.route('/patients/today', methods=['GET'])
def get_patients_today():
    return jsonify({"count": 42})

@mock_bp.route('/sos/active', methods=['GET'])
def get_sos_active():
    return jsonify({"count": 3})

@mock_bp.route('/routes/recent', methods=['GET'])
def get_routes_recent():
    return jsonify({"count": 12})

@mock_bp.route('/patients/nearby', methods=['GET'])
def get_patients_nearby():
    return jsonify([
        {
            "id": "P001",
            "name": "Arjun Kumar",
            "latitude": 9.4981,
            "longitude": 76.3388,
            "address": "Alappuzha Center",
            "priority": "HIGH"
        },
        {
            "id": "P002",
            "name": "Meera Lakshmi",
            "latitude": 9.4990,
            "longitude": 76.3400,
            "address": "Kuttanad Backwaters",
            "priority": "MEDIUM"
        }
    ])

@mock_bp.route('/risk-zones', methods=['GET'])
def get_risk_zones():
    return jsonify([
        {
            "center": {"lat": 9.5000, "lon": 76.3450},
            "risk_level": "CRITICAL",
            "risk_score": 95
        },
        {
            "center": {"lat": 9.4800, "lon": 76.3300},
            "risk_level": "HIGH",
            "risk_score": 75
        }
    ])

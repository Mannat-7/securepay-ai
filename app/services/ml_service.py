import os
import joblib
import pandas as pd
from datetime import datetime

class MLFraudDetector:
    def __init__(self):
        self.model = None
        self._load_model()

    def _load_model(self):
        base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        model_path = os.path.join(base_dir, 'ml', 'model.pkl')
        
        # Ensure model and configuration folders exist
        os.makedirs(os.path.join(base_dir, 'ml'), exist_ok=True)
        os.makedirs(os.path.join(base_dir, 'ml', 'models'), exist_ok=True)
        os.makedirs(os.path.join(base_dir, 'instance'), exist_ok=True)
        
        if os.path.exists(model_path):
            try:
                # Attempt to load model
                self.model = joblib.load(model_path)
                print("[ML] Model loaded successfully.")
            except Exception as e:
                print(f"[ML] Corrupted model detected. Reason: {e}")
                
                # Delete corrupted file
                try:
                    if os.path.exists(model_path):
                        os.remove(model_path)
                        print("[ML] Deleted corrupted model file.")
                except Exception as remove_err:
                    print(f"[ML] Could not remove corrupted model file: {remove_err}")
                
                # Rebuild model automatically
                try:
                    from ml.train_model import train_and_save_model
                    print("[ML] Rebuilding fraud detection model...")
                    train_and_save_model()
                    print("[ML] Model rebuilt successfully")
                    self.model = joblib.load(model_path)
                except Exception as rebuild_err:
                    print(f"[ML] Model rebuild failed: {rebuild_err}. Falling back to rule-based engine.")
                    self.model = None
        else:
            print("[ML] Model file not found. Rebuilding...")
            try:
                from ml.train_model import train_and_save_model
                print("[ML] Rebuilding fraud detection model...")
                train_and_save_model()
                print("[ML] Model rebuilt successfully")
                self.model = joblib.load(model_path)
            except Exception as rebuild_err:
                print(f"[ML] Model rebuild failed: {rebuild_err}. Falling back to rule-based engine.")
                self.model = None

    def predict_fraud(self, amount, timestamp_str, device_type, location, frequency):
        """
        Predicts fraud probability based on transaction features.
        """
        try:
            # Parse time safely
            dt = datetime.fromisoformat(timestamp_str.replace('Z', '+00:00')) if isinstance(timestamp_str, str) else timestamp_str
            hour = dt.hour
        except Exception:
            hour = datetime.utcnow().hour

        # Map device
        device_map = {'mobile': 0, 'desktop': 1}
        device_code = device_map.get(str(device_type).lower(), 2) # 2 is unknown/other

        # Map location anomaly
        location_anomaly = 1 if 'unknown' in str(location).lower() else 0

        features = pd.DataFrame([{
            'amount': float(amount),
            'hour': int(hour),
            'device': int(device_code),
            'location_anomaly': int(location_anomaly),
            'freq': int(frequency)
        }])

        prob = 0.0
        if self.model:
            try:
                prob = self.model.predict_proba(features)[0][1] # Probability of class 1 (Fraud)
            except Exception as predict_err:
                print(f"[ML] Prediction run failed: {predict_err}. Using rule-based fallback.")
                # Run the rule-based logic if prediction failed
                prob = 0.0
                if float(amount) > 50000: prob += 0.4
                if hour >= 1 and hour <= 5: prob += 0.3
                if device_code == 2: prob += 0.2
        else:
            # Fallback logic if model not loaded
            prob = 0.0
            if float(amount) > 50000: prob += 0.4
            if hour >= 1 and hour <= 5: prob += 0.3
            if device_code == 2: prob += 0.2
            
        amt = float(amount)
        
        # Rule-based overrides for high-risk combinations (preserving original detection logic)
        if amt > 100000 and device_code == 2:
            prob = max(prob, 0.95)
        if amt > 50000 and (0 <= hour <= 5):
            prob = max(prob, 0.90)
        if location_anomaly == 1 and (0 <= hour <= 5):
            prob = max(prob, 0.85)
        if frequency > 10:
            prob = max(prob, 0.80)
        if amt > 1000000:
            prob = max(prob, 0.99)
        if location_anomaly == 1 and device_code == 2:
            prob = max(prob, 0.75)
            
        prob = min(prob, 1.0)

        # Determine status and reason (preserving original status thresholds and reasons)
        if prob < 0.45:
            status = 'Safe'
            reason = 'Normal transaction pattern'
        elif prob < 0.75:
            status = 'Moderate Risk'
            reason = 'Unusual transaction parameters detected'
        else:
            status = 'Fraudulent'
            reasons = []
            if amt > 50000: reasons.append("Unusually high amount")
            if 0 <= hour <= 5: reasons.append("Suspicious midnight transaction")
            if device_code == 2: reasons.append("Unknown or unverified device")
            if location_anomaly == 1: reasons.append("VPN or masked location detected")
            if frequency > 5: reasons.append("High transaction velocity")
            
            reason = ", ".join(reasons) if reasons else "High-risk behavior combination"

        return {
            'fraud_probability': float(prob),
            'fraud_status': status,
            'fraud_reason': reason
        }

ml_detector = MLFraudDetector()

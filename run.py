# @license
# SPDX-License-Identifier: Apache-2.0

import os

# Safe directory creation before imports happen to prevent directory missing errors
base_dir = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(base_dir, 'ml'), exist_ok=True)
os.makedirs(os.path.join(base_dir, 'ml', 'models'), exist_ok=True)
os.makedirs(os.path.join(base_dir, 'instance'), exist_ok=True)

# Ensure ML model exists/is repaired safely before app imports and runs
model_path = os.path.join(base_dir, 'ml', 'model.pkl')
if not os.path.exists(model_path):
    print("[ML] Model file pkl not found on startup boot. Rebuilding...")
    try:
        from ml.train_model import train_and_save_model
        train_and_save_model()
    except Exception as e:
        print(f"[ML] Pre-boot model training failed: {e}. Graceful fallback scoring will be active.")

app = None
try:
    from app import create_app
    app = create_app()
except Exception as e:
    print(f"[Fatal Startup Error] Failed to initialize Flask application creation: {e}")

if __name__ == '__main__':
    if app:
        print("[System] Starting resilient Flask server on port 5000...")
        app.run(debug=True, host='0.0.0.0', port=5000)
    else:
        print("[Error] App initialization failed completely, cannot run Flask development server.")

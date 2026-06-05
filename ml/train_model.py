import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
import joblib
import os

def create_dummy_dataset(n_samples=100):
    np.random.seed(42)
    
    # Feature 1: Amount
    amount_normal = np.random.exponential(scale=2000, size=int(n_samples * 0.8))
    amount_high = np.random.uniform(50000, 200000, size=n_samples - int(n_samples * 0.8))
    amount = np.concatenate([amount_normal, amount_high])
    np.random.shuffle(amount)
    
    # Feature 2: Hour of day (0-23)
    hour = np.random.randint(0, 24, size=n_samples)
    
    # Feature 3: Device type (0: mobile, 1: desktop, 2: unknown/tablet)
    device = np.random.choice([0, 1, 2], size=n_samples, p=[0.7, 0.2, 0.1])
    
    # Feature 4: Location anomaly (0: normal, 1: unusual)
    location_anomaly = np.random.choice([0, 1], size=n_samples, p=[0.8, 0.2])
    
    # Feature 5: Frequency of transactions (tx per day)
    freq = np.random.poisson(lam=2, size=n_samples)
    
    df = pd.DataFrame({
        'amount': amount,
        'hour': hour,
        'device': device,
        'location_anomaly': location_anomaly,
        'freq': freq
    })
    
    # Generate labels (1: Fraud, 0: Safe)
    is_fraud = np.zeros(n_samples, dtype=int)
    
    for i in range(n_samples):
        score = 0
        amt = df.loc[i, 'amount']
        hr = df.loc[i, 'hour']
        dev = df.loc[i, 'device']
        loc = df.loc[i, 'location_anomaly']
        frq = df.loc[i, 'freq']
        
        if amt > 10000: score += 1
        if amt > 50000: score += 3
        if amt > 100000: score += 5
        if 0 <= hr <= 5: score += 2
        if dev == 2: score += 2
        if loc == 1: score += 3
        if frq > 5: score += 2
        if frq > 10: score += 4
        
        # Fraud if score >= 5
        if score >= 5:
            is_fraud[i] = 1
            
    df['is_fraud'] = is_fraud
    return df

def train_and_save_model():
    print("[ML] Generating highly optimized dummy dataset...")
    df = create_dummy_dataset(100) # Reduced to 100 samples for ultra-low footprint
    
    X = df.drop('is_fraud', axis=1)
    y = df['is_fraud']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    print("[ML] Training highly lightweight Random Forest model...")
    # Drastically optimized: estimators=3, max_depth=3 for tiny file size and immediate startup
    model = RandomForestClassifier(n_estimators=3, max_depth=3, random_state=42)
    model.fit(X_train, y_train)
    
    score = model.score(X_test, y_test)
    print(f"[ML] Model accuracy on test set: {score:.4f}")
    
    # Auto-create necessary directories
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.makedirs(os.path.join(base_dir, 'ml'), exist_ok=True)
    os.makedirs(os.path.join(base_dir, 'ml', 'models'), exist_ok=True)
    os.makedirs(os.path.join(base_dir, 'instance'), exist_ok=True)
    
    model_path = os.path.join(base_dir, 'ml', 'model.pkl')
    
    # Save the model cleanly
    try:
        joblib.dump(model, model_path, compress=3) # Use compression level 3 to minimize size
        print(f"[ML] Model saved successfully to {model_path}")
    except Exception as e:
        print(f"[ML] Error saving model: {e}")

if __name__ == '__main__':
    train_and_save_model()

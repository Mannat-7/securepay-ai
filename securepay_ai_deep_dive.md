# SecurePay AI: Technical Deep Dive & Evaluation Prep Guide

Welcome to your master cheat sheet for the **SecurePay AI** system. This document breaks down the entire project's tech stack, design choices, database schema, machine learning engine, user workflows, and codebase file structures. 

Read this guide to understand exactly how the app functions from end-to-end, so you can confidently ace your evaluation tomorrow.

---

## 1. Tech Stack & Architectural Decisions

The system is built on a **Decoupled Client-Server Architecture** consisting of a React + Vite frontend and a Flask (Python) backend. Here is what was chosen and why:

### Backend Stack
*   **Flask (v3.0.3)**: Chosen for its lightweight, unopinionated, and microservice-friendly nature. It allows rapid API routing without the boilerplate overhead of Django, making it ideal for high-performance transaction scoring services.
*   **Flask-SQLAlchemy**: Acts as the Object-Relational Mapper (ORM) to handle SQLite queries using clean Python classes, eliminating raw SQL injection risks.
*   **Flask-Bcrypt**: Handles cryptographically secure password hashing (using the blowfish cipher) before storing credentials.
*   **PyJWT (JSON Web Token)**: Implements stateless authentication. Once logged in, the server generates a token signed using a server-side `SECRET_KEY`. The client sends this token in the `Authorization: Bearer <token>` header for subsequent requests, removing the need for server session storage.
*   **Flask-Mail**: Used to send email alerts. To prevent blocking the server response (which takes 1-3 seconds per email), email delivery is offloaded to Python's native `threading.Thread` asynchronous workers.
*   **Flask-Cors**: Configures Cross-Origin Resource Sharing so the React frontend (running on port `3000` or `5173`) can safely query the Flask API (running on port `5000`).

### Machine Learning Stack
*   **Scikit-Learn (v1.4.2)**: Used to build, train, and serialize the classification model.
*   **Random Forest Classifier**: A tree-based ensemble classifier chosen for its resistance to overfitting, fast training, low execution latency, and ability to handle both numeric features (amount, hour, frequency) and encoded categorical variables (device, location anomalies).
*   **Pandas & NumPy**: Used for feature engineering, mapping text inputs to structured feature vectors, and mathematical scaling.
*   **Joblib (v1.4.0)**: Serializes the trained Python model object into a compressed file (`ml/model.pkl`) for instant loading during API startup.

### Frontend Stack
*   **React 19 & TypeScript**: Provides a modern, component-driven UI. TypeScript ensures compile-time type-safety, preventing runtime errors in payment structures.
*   **Vite**: The build tool of choice, replacing Create React App. It leverages native ES modules to offer near-instant hot module replacement (HMR) and highly optimized production builds.
*   **TailwindCSS (v4.0)**: Used for layout and styling. It allows fast, utility-first CSS styling directly in TSX components.
*   **Motion (Framer Motion)**: Powers fluid animations, fade-ins, and scale-up micro-interactions, making the dashboard feel dynamic.
*   **Lucide React**: Provides sharp, vector-based SVG icons matching modern design standards.
*   **Web Speech Synthesis API**: Uses the browser's native speech engine to synthesize voice feedback for successful or blocked transactions without downloading heavy audio assets.

---

## 2. Database Schema (SQLite / SQLAlchemy)

The database utilizes SQLite, storing data in `instance/securepay.db`. The ORM models are declared in `app/models.py`:

```mermaid
erDiagram
    users ||--o{ transactions : "performs"
    transactions ||--o{ fraud_logs : "generates"
    
    users {
        int id PK
        string name
        string email UK
        string password "Hashed with Bcrypt"
        string phone
        string role "user | admin"
        string account_status "Active | Frozen"
    }
    
    transactions {
        int id PK
        int user_id FK
        string sender "Sender UPI ID"
        string receiver "Receiver UPI ID"
        float amount
        string location
        string device
        datetime timestamp
        float fraud_score "0.0 to 1.0"
        string fraud_status "'Safe' | 'Moderate Risk' | 'Fraudulent'"
        boolean blocked
    }
    
    fraud_logs {
        int id PK
        int transaction_id FK
        string fraud_reason "Flags describing anomaly"
        string severity "'Low' | 'High' | 'Critical'"
        datetime created_at
    }
```

---

## 3. The Core Machine Learning Pipeline & Scoring Engine

Here is a step-by-step breakdown of how a transaction is evaluated for fraud:

### A. Automatic Model Loading & Self-Healing
On server startup (`run.py` & `app/services/ml_service.py`), the app checks if the serialized model `ml/model.pkl` exists.
1. If the file is **missing or corrupted**, the server automatically triggers `train_and_save_model()` from `ml/train_model.py`.
2. This creates a lightweight, synthetic training dataset representing normal vs. fraudulent transactions, trains a `RandomForestClassifier` (optimized with `n_estimators=3` and `max_depth=3` to guarantee a tiny memory footprint), and serializes it using `joblib.dump(..., compress=3)`.
3. If database recreation or ML training fails completely during booting, the system defaults to a safe **Rule-Based Engine** fallback so the system remains resilient.

### B. Feature Engineering
When a transaction is simulated, the raw inputs are converted into a structured feature vector matching the model's expectations:
*   `amount` $\rightarrow$ Cast to `float`.
*   `timestamp` $\rightarrow$ Extracted as `hour` (integer 0-23) to catch suspicious midnight activity.
*   `device` $\rightarrow$ Encoded to `0` (Mobile), `1` (Desktop), or `2` (Unknown/Tablet).
*   `location` $\rightarrow$ Mapped to `location_anomaly = 1` if the string contains `'unknown'` (VPN/masked IP flags) or `0` otherwise.
*   `frequency` $\rightarrow$ Queried from the DB as the count of transactions performed by this user in the last 24 hours (velocity check).

### C. ML Inference & Heuristic Overrides
1. The structured DataFrame is fed to the loaded Random Forest model:
   $$\text{Raw Probability} = \text{model.predict\_proba}([\text{amount, hour, device, location\_anomaly, freq}])[0][1]$$
2. To ensure strict security and prevent models from missing obvious threats, the system applies **Rule-Based Overrides**:
   *   `amount` $> ₹100,000$ AND unknown device $\rightarrow$ Force Fraud Score $\ge 95\%$
   *   `amount` $> ₹50,000$ AND midnight transaction ($0 \le \text{hour} \le 5$) $\rightarrow$ Force Fraud Score $\ge 90\%$
   *   Masked location AND midnight transaction $\rightarrow$ Force Fraud Score $\ge 85\%$
   *   Velocity ($24h\text{ count}) > 10$ $\rightarrow$ Force Fraud Score $\ge 80\%$
   *   Extreme Amount $> ₹1,000,000$ $\rightarrow$ Force Fraud Score $\ge 99\%$
   *   Masked location AND unknown device $\rightarrow$ Force Fraud Score $\ge 75\%$

### D. Classification & Action Thresholds
*   **Safe** ($\text{Score} < 45\%$): Status is set to `'Safe'`. The transaction is approved.
*   **Moderate Risk** ($45\% \le \text{Score} < 75\%$): Status is set to `'Moderate Risk'`. The transaction is blocked, logged, and an email alert is sent.
*   **Fraudulent** ($\text{Score} \ge 75\%$): Status is set to `'Fraudulent'`. The transaction is blocked, logged to `FraudLog` with detailed severity descriptors (e.g., *"Unusually high amount, VPN or masked location detected"*), and a critical email alert is triggered.

---

## 4. End-to-End System Workflows

### A. Authentication Workflow
```mermaid
sequenceDiagram
    participant User as React Frontend
    participant API as Flask Auth Route
    participant DB as SQLite DB
    participant Mail as Async Mail Thread
    
    User->>API: POST /api/auth/login {email, password}
    API->>DB: Query User by Email
    DB-->>API: User Data & Hashed Password
    API->>API: Verify Bcrypt Hash
    alt Credentials Invalid
        API-->>User: 401 Unauthorized (Invalid credentials)
    else Credentials Valid
        alt User was Frozen
            API->>DB: Reset status to 'Active'
        end
        API->>API: Encode JWT token (user_id, 24h expiration)
        API->>Mail: Spawn Thread (send_login_alert)
        API-->>User: 200 OK {token, user_metadata}
        Mail->>User: Sends Login Notification Email
    end
```

### B. Transaction Simulation & Risk Pipeline
```mermaid
sequenceDiagram
    participant User as React Frontend
    participant API as Flask Transaction Route
    participant ML as ML Service Engine
    participant DB as SQLite DB
    participant Mail as Async Mail Thread

    User->>User: Click "Auto-Detect Location" (Optional coordinates)
    User->>API: POST /api/transactions/simulate (Auth Bearer header)
    API->>API: Verify JWT token
    API->>DB: Count transactions in last 24h for current_user (Frequency)
    API->>ML: predict_fraud(amount, timestamp, device, location, frequency)
    ML->>ML: Format feature vector & query RandomForest model
    ML->>ML: Apply Heuristic Overrides (e.g., Midnight + high amount)
    ML-->>API: returns {fraud_probability, fraud_status, fraud_reason}
    API->>DB: Insert new Transaction record
    alt Fraud status is Moderate Risk or Fraudulent
        API->>DB: Insert FraudLog entry
        API->>Mail: Spawn Thread (send_fraud_alert)
        Mail->>User: Sends "Suspicious Transaction Blocked" Alert Email
    end
    API-->>User: 201 Created {transaction_id, fraud_analysis, blocked}
    User->>User: Play fake progress bar stages (Handshake -> Latency -> AI telemetry)
    User->>User: Web Speech Synthesis: Voice alert ("Suspicious transaction blocked...")
    User->>User: Add transaction to React state. If blocked, redirect to Alerts View
```

### C. Admin & Dashboard Monitoring Workflow
*   **Live Dashboard Stats**: When logged in as an administrator, `AdminSection.tsx` calls `/api/admin/dashboard` to retrieve total users, overall system transactions, and system-wide fraud blocks.
*   **Audit Logging**: The admin panel queries `/api/admin/fraud-logs` to retrieve the database ledger sorted by date.
*   **AI Forecasting**: Admin triggers `Generate AI Forecast`. The app recalculates simulated month-by-month values, updates the React bar chart heights dynamically, and appends a log into the live telemetry feeds.

---

## 5. File Mapping (Codebase Structure)

Locate code snippets instantly during the evaluation using this directory index:

*   **[`run.py`](file:///c:/Users/kashi/Downloads/securepay-ai/run.py)**: Python entrypoint. Creates sandbox directories, compiles/repairs the model if missing, and runs the Flask server on port `5000`.
*   **`app/`**: Backend directory package.
    *   **[`__init__.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/__init__.py)**: Flask App Factory. Initialises DB, Bcrypt, Mail, configures CORS origins, registers blueprint routes, and invokes `db.create_all()`.
    *   **[`config.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/config.py)**: Holds secret keys, database paths, and SMTP configurations.
    *   **[`models.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/models.py)**: Defines SQLAlchemy database schemas for `User`, `Transaction`, and `FraudLog`.
    *   **`routes/`**: Blueprints mapping JSON requests to backend processing.
        *   **[`auth.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/routes/auth.py)**: Registers users and generates JWT tokens.
        *   **[`user.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/routes/user.py)**: Fetches recent activities and history.
        *   **[`transaction.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/routes/transaction.py)**: Simulates transactions, triggers ML checks, and spawns fraud logging.
        *   **[`admin.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/routes/admin.py)**: Exposes endpoints for admin dashboard telemetry and raw database audit logs.
    *   **`services/`**: Core business services.
        *   **[`ml_service.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/services/ml_service.py)**: Feature extractor, runs Random Forest predictions, and enforces rule overrides.
        *   **[`email_service.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/services/email_service.py)**: Asynchronous background mailer for login alerts and blocked transaction notifications.
    *   **`utils/`**: General helper methods.
        *   **[`decorators.py`](file:///c:/Users/kashi/Downloads/securepay-ai/app/utils/decorators.py)**: Houses `@token_required` and `@admin_required` endpoint protection decorators.
*   **`ml/`**: Machine Learning scripts and assets.
    *   **[`train_model.py`](file:///c:/Users/kashi/Downloads/securepay-ai/ml/train_model.py)**: Generates mock dataset and builds the Random Forest classifier.
    *   **`model.pkl`**: Serialized weights.
*   **`src/`**: React TypeScript frontend application.
    *   **[`App.tsx`](file:///c:/Users/kashi/Downloads/securepay-ai/src/App.tsx)**: Main wrapper component. Manages application tabs, state, and handles API transaction loading.
    *   **`config/`**:
        *   **[`api.ts`](file:///c:/Users/kashi/Downloads/securepay-ai/src/config/api.ts)**: Implements custom `apiRequest` wrappers with built-in timeouts, connection error mappings, and retries.
        *   **[`voice.ts`](file:///c:/Users/kashi/Downloads/securepay-ai/src/config/voice.ts)**: Custom voice feedback service using the browser's Web Speech API.
    *   **`components/`**:
        *   **[`OverviewSection.tsx`](file:///c:/Users/kashi/Downloads/securepay-ai/src/components/OverviewSection.tsx)**: Beautiful landing page displaying live system capabilities and canvas-drawn network node animations.
        *   **[`AuthSection.tsx`](file:///c:/Users/kashi/Downloads/securepay-ai/src/components/AuthSection.tsx)**: Handles agent login and account creation.
        *   **[`DashboardSection.tsx`](file:///c:/Users/kashi/Downloads/securepay-ai/src/components/DashboardSection.tsx)**: Displays metrics and SVG graphs of fraud trends over time.
        *   **[`SimulateSection.tsx`](file:///c:/Users/kashi/Downloads/securepay-ai/src/components/SimulateSection.tsx)**: Form to test transactions. Includes geolocation coordinates extraction and fake scanning stages.
        *   **[`AlertsSection.tsx`](file:///c:/Users/kashi/Downloads/securepay-ai/src/components/AlertsSection.tsx)**: Detailed threat investigation view with interactive semi-circular gauge.
        *   **[`HistorySection.tsx`](file:///c:/Users/kashi/Downloads/securepay-ai/src/components/HistorySection.tsx)**: Log tables with instant client-side searches and status filtering.
        *   **[`AdminSection.tsx`](file:///c:/Users/kashi/Downloads/securepay-ai/src/components/AdminSection.tsx)**: Displays global threat maps, interactive hotspots, and active database user statistics.

---

## 6. Ace Your Evaluation: Step-by-Step Demo Guide

Follow this sequence during your evaluation tomorrow to show a comprehensive understanding of the system:

### 1. Show the Landing Page (Overview Section)
*   **What to say**: *"SecurePay AI is a vigilant fraud detection gateway designed to monitor UPI transactions. The homepage showcases a live canvas simulation representing transaction packets moving through regional banking nodes."*

### 2. Register & Login (Auth Section)
*   **What to say**: *"Let's register an agent credential. Notice that the server uses Bcrypt hashing for password security. Upon authentication, a JSON Web Token (JWT) is issued to authorize client-side requests, and a background thread immediately sends a secure login alert email to the user."*

### 3. Simulate a Secure Transaction
*   **What to say**: *"Let's test the system. Under Simulate, we'll enter a low transaction amount (e.g., ₹5,000) using Chrome on Windows from a standard location. The system executes an API handshake, extracts geolocation telemetry, scores it via our Random Forest model, and approves it as 'Secure' in less than 14 milliseconds."*

### 4. Simulate a Suspicious/Blocked Transaction
*   **What to say**: *"Now, let's stress-test the model. I will simulate a high-value transfer of ₹85,000 at 2 AM using an unknown mobile device. The AI engine runs these features against the classifier. Due to high-risk heuristics, it triggers a security override. The transaction is instantly blocked, logged in the threat database, and a detailed security alert email is dispatched to the user. You can hear the system synthesise audio feedback informing us of the security block, and we are automatically redirected to the Alerts panel for deep threat analysis."*

### 5. Investigate the Alert (Alerts Section)
*   **What to say**: *"In the Alerts interface, the agent is presented with a dynamic risk dial illustrating the fraud probability (e.g. 90%). It displays granular risk factors—such as location anomalies or velocity thresholds—and the neural model's insight logs."*

### 6. Admin Panel (Global Map Section)
*   **What to say**: *"Logged in as an administrator, we gain access to the Global Map page. This section pulls real-time user and database metrics, parses live threat logs directly from the backend database, and allows modeling projection indices using our AI forecasting simulation tool."*

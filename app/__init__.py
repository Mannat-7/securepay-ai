from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail
from flask_bcrypt import Bcrypt
from flask_cors import CORS
from app.config import Config

db = SQLAlchemy()
mail = Mail()
bcrypt = Bcrypt()

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    mail.init_app(app)
    bcrypt.init_app(app)
    CORS(app, resources={r"/api/*": {
        "origins": [
            "http://localhost:3000",
            "http://127.0.0.1:3000",
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ]
    }})

    from app.routes.auth import auth_bp
    from app.routes.user import user_bp
    from app.routes.admin import admin_bp
    from app.routes.transaction import transaction_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(user_bp, url_prefix='/api/user')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(transaction_bp, url_prefix='/api/transactions')

    import os
    with app.app_context():
        try:
            db.create_all()
        except Exception as e:
            print(f"[DB] Database initialization failed: {e}. Attempting database recovery...")
            try:
                # Resolve db path
                db_path = os.path.join(app.instance_path, 'securepay.db')
                if os.path.exists(db_path):
                    os.remove(db_path)
                    print(f"[DB] Successfully deleted corrupted database file at {db_path}")
                else:
                    # In case of absolute sqlite URI, resolve manually
                    db_uri = app.config.get('SQLALCHEMY_DATABASE_URI', '')
                    if 'sqlite:///' in db_uri:
                        sqlite_file = db_uri.replace('sqlite:///', '')
                        if os.path.exists(sqlite_file):
                            os.remove(sqlite_file)
                            print(f"[DB] Successfully deleted corrupted database file at {sqlite_file}")
                
                db.create_all()
                print("[DB] Database successfully recreated and recovered.")
            except Exception as recover_err:
                print(f"[DB] Fatal database recovery failure: {recover_err}")

    return app

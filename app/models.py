from datetime import datetime
from app import db

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(60), nullable=False)
    phone = db.Column(db.String(20), nullable=True)
    role = db.Column(db.String(20), default='user')
    account_status = db.Column(db.String(20), default='Active')
    transactions = db.relationship('Transaction', backref='user_details', lazy=True)

class Transaction(db.Model):
    __tablename__ = 'transactions'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    sender = db.Column(db.String(100), nullable=False)
    receiver = db.Column(db.String(100), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    location = db.Column(db.String(100), nullable=False)
    device = db.Column(db.String(50), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    fraud_score = db.Column(db.Float, nullable=False)
    fraud_status = db.Column(db.String(20), nullable=False) # Safe, Moderate Risk, Fraudulent
    blocked = db.Column(db.Boolean, default=False)
    
    logs = db.relationship('FraudLog', backref='transaction_details', lazy=True)

class FraudLog(db.Model):
    __tablename__ = 'fraud_logs'
    id = db.Column(db.Integer, primary_key=True)
    transaction_id = db.Column(db.Integer, db.ForeignKey('transactions.id'), nullable=False)
    fraud_reason = db.Column(db.String(255), nullable=False)
    severity = db.Column(db.String(20), default='Low')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

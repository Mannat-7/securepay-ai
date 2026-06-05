from flask import Blueprint, jsonify
from app.models import Transaction
from app.utils.decorators import token_required

user_bp = Blueprint('user', __name__)

@user_bp.route('/dashboard', methods=['GET'])
@token_required
def dashboard(current_user):
    transactions = Transaction.query.filter_by(user_id=current_user.id).all()
    
    total = len(transactions)
    safe = sum(1 for t in transactions if t.fraud_status == 'Safe')
    suspicious = sum(1 for t in transactions if t.fraud_status == 'Moderate Risk')
    fraud = sum(1 for t in transactions if t.fraud_status == 'Fraudulent')
    
    latest = transactions[-5:] if total >= 5 else transactions
    latest_data = [{
        'id': t.id,
        'amount': t.amount,
        'receiver': t.receiver,
        'status': t.fraud_status,
        'timestamp': t.timestamp.isoformat()
    } for t in reversed(latest)]
    
    return jsonify({
        'total_transactions': total,
        'safe_transactions': safe,
        'suspicious_transactions': suspicious,
        'fraud_detected_count': fraud,
        'latest_activity': latest_data
    }), 200

@user_bp.route('/transactions', methods=['GET'])
@token_required
def get_transactions(current_user):
    transactions = Transaction.query.filter_by(user_id=current_user.id).order_by(Transaction.timestamp.desc()).all()
    
    return jsonify([{
        'id': t.id,
        'sender': t.sender,
        'receiver': t.receiver,
        'amount': t.amount,
        'location': t.location,
        'device': t.device,
        'timestamp': t.timestamp.isoformat(),
        'fraud_score': t.fraud_score,
        'fraud_status': t.fraud_status
    } for t in transactions]), 200

from flask import Blueprint, request, jsonify
from app import db
from app.models import Transaction, FraudLog
from app.utils.decorators import token_required
from app.services.ml_service import ml_detector
from app.services.email_service import send_fraud_alert
from datetime import datetime, timedelta

transaction_bp = Blueprint('transaction', __name__)

@transaction_bp.route('/simulate', methods=['POST'])
@token_required
def simulate_transaction(current_user):
    # Account freeze check removed per new security workflow

    data = request.get_json()
    
    required_fields = ['sender', 'receiver', 'amount', 'location', 'device']
    if not data or not all(field in data for field in required_fields):
        return jsonify({'message': 'Missing required fields'}), 400
        
    timestamp_str = data.get('transaction_time', datetime.utcnow().isoformat())
    
    # Calculate frequency (transactions in last 24h)
    yesterday = datetime.utcnow() - timedelta(days=1)
    
    freq = Transaction.query.filter(
        Transaction.user_id == current_user.id,
        Transaction.timestamp >= yesterday
    ).count()
    
    # Call ML Service
    ml_result = ml_detector.predict_fraud(
        amount=data['amount'],
        timestamp_str=timestamp_str,
        device_type=data['device'],
        location=data['location'],
        frequency=freq
    )
    
    fraud_score = ml_result['fraud_probability']
    fraud_status = ml_result['fraud_status']
    fraud_reason = ml_result['fraud_reason']
    
    is_blocked = fraud_status in ['Fraudulent', 'Moderate Risk']
    
    # Do not permanently freeze the account, just block the transaction
    
    # Create transaction
    new_transaction = Transaction(
        user_id=current_user.id,
        sender=data['sender'],
        receiver=data['receiver'],
        amount=data['amount'],
        location=data['location'],
        device=data['device'],
        fraud_score=fraud_score,
        fraud_status=fraud_status,
        blocked=is_blocked
    )
    db.session.add(new_transaction)
    db.session.commit()
    
    # Handle Fraud
    if fraud_status in ['Moderate Risk', 'Fraudulent']:
        # Create Log
        log = FraudLog(
            transaction_id=new_transaction.id,
            fraud_reason=fraud_reason,
            severity='Critical' if fraud_status == 'Fraudulent' else 'High'
        )
        db.session.add(log)
        db.session.commit()
        
        # Always send an email alert for blocked transactions
        tx_data = {
            'amount': new_transaction.amount,
            'timestamp': new_transaction.timestamp.isoformat(),
            'location': new_transaction.location,
            'device': new_transaction.device,
            'receiver': new_transaction.receiver
        }
        send_fraud_alert(current_user.email, tx_data, fraud_score, fraud_reason)
            
    return jsonify({
        'message': 'Transaction processed',
        'transaction_id': new_transaction.id,
        'fraud_analysis': ml_result,
        'blocked': is_blocked
    }), 201

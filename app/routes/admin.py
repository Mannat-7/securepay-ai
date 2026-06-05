from flask import Blueprint, jsonify
from app.models import User, Transaction, FraudLog
from app.utils.decorators import token_required, admin_required

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/dashboard', methods=['GET'])
@token_required
@admin_required
def admin_dashboard(current_user):
    total_users = User.query.count()
    total_transactions = Transaction.query.count()
    
    fraud_attempts = Transaction.query.filter_by(fraud_status='Fraudulent').count()
    high_risk = Transaction.query.filter_by(fraud_status='Moderate Risk').count()
    
    return jsonify({
        'total_users': total_users,
        'total_transactions': total_transactions,
        'fraud_attempts': fraud_attempts,
        'high_risk_transactions': high_risk
    }), 200

@admin_bp.route('/fraud-logs', methods=['GET'])
@token_required
@admin_required
def get_fraud_logs(current_user):
    logs = FraudLog.query.order_by(FraudLog.created_at.desc()).all()
    
    return jsonify([{
        'log_id': log.id,
        'transaction_id': log.transaction_id,
        'reason': log.fraud_reason,
        'timestamp': log.created_at.isoformat()
    } for log in logs]), 200

@admin_bp.route('/analytics', methods=['GET'])
@token_required
@admin_required
def analytics(current_user):
    # Simplistic analytics
    safe_count = Transaction.query.filter_by(fraud_status='Safe').count()
    mod_count = Transaction.query.filter_by(fraud_status='Moderate Risk').count()
    fraud_count = Transaction.query.filter_by(fraud_status='Fraudulent').count()
    
    # We could do more complex group_by, but this is sufficient for dummy APIs
    return jsonify({
        'status_distribution': {
            'Safe': safe_count,
            'Moderate Risk': mod_count,
            'Fraudulent': fraud_count
        }
    }), 200

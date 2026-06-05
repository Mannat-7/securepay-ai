from flask_mail import Message
from app import mail
import threading
from flask import current_app

import traceback

def send_async_email(app, msg):
    with app.app_context():
        print(f"Preparing to send email to: {msg.recipients}")
        try:
            print("Executing mail.send(msg)...")
            mail.send(msg)
            print("EMAIL SENT SUCCESSFULLY")
        except Exception as e:
            print(f"Failed to send email to {msg.recipients}. Exception:")
            traceback.print_exc()

def send_login_alert(user_email, user_name):
    """
    Sends a login notification email.
    """
    app = current_app._get_current_object()
    msg = Message('New login detected on your SecurePay AI account',
                  recipients=[user_email])
    msg.body = f"Hello {user_name},\n\nA new login was detected on your SecurePay AI account.\n\nRegards,\nSecurePay AI Team"
    thread = threading.Thread(target=send_async_email, args=[app, msg])
    thread.start()

def send_fraud_alert(user_email, transaction_data, fraud_probability, fraud_reason):
    """
    Sends a fraud alert email.
    """
    app = current_app._get_current_object()
    msg = Message('SecurePay AI Security Alert – Suspicious Transaction Blocked',
                  recipients=[user_email])
    
    body = f"""
    Hello,
    
    Suspicious transaction of ₹{transaction_data['amount']} to {transaction_data.get('receiver', 'Unknown')} detected from {transaction_data['device']} at {transaction_data['timestamp']}. 
    This transaction has been blocked for your security. Your account remains active.
    
    Transaction Details:
    - Amount: ₹{transaction_data['amount']}
    - Receiver: {transaction_data.get('receiver', 'Unknown')}
    - Time: {transaction_data['timestamp']}
    - Location: {transaction_data['location']}
    - Device: {transaction_data['device']}
    
    Fraud Probability: {fraud_probability * 100:.2f}%
    Reason: {fraud_reason}
    Transaction Status: Blocked
    Security Action Taken: Blocked only this transaction.
    
    Suggested Action: Please review your recent activity. You can continue using your account normally.
    
    Regards,
    SecurePay AI Team
    """
    msg.body = body
    
    # Send email in background thread so it doesn't block API
    thread = threading.Thread(target=send_async_email, args=[app, msg])
    thread.start()

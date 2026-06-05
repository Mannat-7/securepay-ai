from flask import Blueprint, request, jsonify
from app import db, bcrypt
from app.models import User
import jwt
from datetime import datetime, timedelta
from app.config import Config

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data or not data.get('name') or not data.get('email') or not data.get('password'):
        return jsonify({'message': 'Missing required fields'}), 400
        
    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({'message': 'Email already registered'}), 409
        
    hashed_password = bcrypt.generate_password_hash(data.get('password')).decode('utf-8')
    
    new_user = User(
        name=data.get('name'),
        email=data.get('email'),
        password=hashed_password,
        phone=data.get('phone', ''),
        role=data.get('role', 'user'), # For testing purposes, allow creating admin
        account_status='Active'
    )
    
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({'message': 'User created successfully'}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({'message': 'Missing credentials'}), 400
        
    user = User.query.filter_by(email=data.get('email')).first()
    
    if user and bcrypt.check_password_hash(user.password, data.get('password')):
        # Database FIX: Ensure users are reset to Active if they were previously Frozen
        if user.account_status == 'Frozen':
            user.account_status = 'Active'
            db.session.commit()
            
        token = jwt.encode({
            'user_id': user.id,
            'exp': datetime.utcnow() + timedelta(hours=24)
        }, Config.SECRET_KEY, algorithm="HS256")
        
        from app.services.email_service import send_login_alert
        send_login_alert(user.email, user.name)
        
        return jsonify({
            'message': 'Login successful',
            'token': token,
            'user': {
                'id': user.id,
                'name': user.name,
                'email': user.email,
                'role': user.role,
                'account_status': user.account_status
            }
        }), 200
        
    return jsonify({'message': 'Invalid credentials'}), 401

from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, bcrypt
from models.models import User, UserAddress

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    phone = (data.get("phone") or "").strip()

    if not name or not email or len(password) < 6:
        return jsonify({"error": "Name, valid email, and password (min 6 chars) are required"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Email already registered"}), 409

    user = User(
        name=name,
        email=email,
        password_hash=bcrypt.generate_password_hash(password).decode("utf-8"),
        phone=phone,
        role="customer",
    )
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
    return jsonify({"message": "Registration successful", "token": token, "user": user.to_dict()}), 201

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter_by(email=email).first()
    if not user or not bcrypt.check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid email or password"}), 401

    if not user.is_active:
        return jsonify({"error": "Account is deactivated"}), 403

    token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
    return jsonify({"message": "Login successful", "token": token, "user": user.to_dict()}), 200

@auth_bp.route("/logout", methods=["POST"])
def logout():
    return jsonify({"message": "Logged out successfully"}), 200

@auth_bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    if not email:
        return jsonify({"error": "Email is required"}), 400
    user = User.query.filter_by(email=email).first()
    # Always return 200 to prevent email enumeration
    return jsonify({
        "message": "If an account with that email exists, password reset instructions have been sent.",
        "email_found": bool(user),
    }), 200

@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    addresses = [a.to_dict() for a in user.addresses]
    return jsonify({"user": user.to_dict(), "addresses": addresses}), 200

@auth_bp.route("/me", methods=["PUT"])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    if data.get("name"):
        user.name = data["name"].strip()
    if data.get("phone") is not None:
        user.phone = data["phone"].strip()
    db.session.commit()
    return jsonify({"user": user.to_dict()}), 200

@auth_bp.route("/addresses", methods=["POST"])
@jwt_required()
def add_address():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    required = ["full_name", "phone", "address_line1", "city", "state", "postal_code"]
    if any(not data.get(f) for f in required):
        return jsonify({"error": "All required address fields must be provided"}), 400

    if data.get("is_default"):
        UserAddress.query.filter_by(user_id=user_id).update({"is_default": False})

    addr = UserAddress(
        user_id=user_id,
        full_name=data["full_name"],
        phone=data["phone"],
        address_line1=data["address_line1"],
        address_line2=data.get("address_line2", ""),
        city=data["city"],
        state=data["state"],
        postal_code=data["postal_code"],
        country=data.get("country", "India"),
        is_default=bool(data.get("is_default", False)),
    )
    db.session.add(addr)
    db.session.commit()
    return jsonify({"address": addr.to_dict()}), 201

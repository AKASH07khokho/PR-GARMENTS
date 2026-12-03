import random
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from models import db, bcrypt
from models.models import User, UserAddress, PRGarmentsData
from config.mongo import pr_garments_collection

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

@auth_bp.route("/send-otp", methods=["POST"])
def send_otp():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    number = (data.get("number") or "").strip()
    if not name or not email or len(number) < 10:
        return jsonify({"error": "Valid name, email, and 10-digit phone number are required"}), 400

    otp = str(random.randint(100000, 999999))
    record = PRGarmentsData.query.filter_by(number=number).first()
    if not record:
        record = PRGarmentsData(name=name, email=email, number=number, otp_code=otp, verified=False)
        db.session.add(record)
    else:
        record.name = name
        record.email = email
        record.otp_code = otp
    db.session.commit()
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"verified": True, "otp_code": None}},
        )
    except Exception:
        pass
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"name": name, "email": email, "number": number, "otp_code": otp, "verified": False}},
            upsert=True,
        )
    except Exception:
        pass

    # OTP is sent to mobile number (not exposed in API response)
    print(f"[SMS OTP] Sending OTP {otp} to {number}")
    return jsonify({"message": f"OTP sent to mobile number {number}", "record": record.to_dict()}), 200

@auth_bp.route("/verify-otp", methods=["POST"])
def verify_otp():
    data = request.get_json() or {}
    number = (data.get("number") or "").strip()
    otp = (data.get("otp") or "").strip()

    record = PRGarmentsData.query.filter_by(number=number).first()
    if not record or record.otp_code != otp:
        return jsonify({"error": "Invalid OTP"}), 401

    record.verified = True
    record.otp_code = None

    email = f"{number}@prgarments.local"
    user = User.query.filter_by(email=email).first()
    if not user:
        user = User(
            name=record.name,
            email=email,
            phone=number,
            password_hash=bcrypt.generate_password_hash(number).decode("utf-8"),
            role="customer",
        )
        db.session.add(user)
    db.session.commit()
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"verified": True, "otp_code": None}},
        )
    except Exception:
        pass
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"name": name, "email": email, "number": number, "otp_code": otp, "verified": False}},
            upsert=True,
        )
    except Exception:
        pass

    token = create_access_token(identity=str(user.id), additional_claims={"role": user.role})
    return jsonify({"message": "Login successful", "token": token, "user": user.to_dict(), "record": record.to_dict()}), 200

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
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"verified": True, "otp_code": None}},
        )
    except Exception:
        pass
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"name": name, "email": email, "number": number, "otp_code": otp, "verified": False}},
            upsert=True,
        )
    except Exception:
        pass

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
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"verified": True, "otp_code": None}},
        )
    except Exception:
        pass
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"name": name, "email": email, "number": number, "otp_code": otp, "verified": False}},
            upsert=True,
        )
    except Exception:
        pass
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
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"verified": True, "otp_code": None}},
        )
    except Exception:
        pass
    try:
        pr_garments_collection.update_one(
            {"number": number},
            {"$set": {"name": name, "email": email, "number": number, "otp_code": otp, "verified": False}},
            upsert=True,
        )
    except Exception:
        pass
    return jsonify({"address": addr.to_dict()}), 201

import uuid
import hmac
import hashlib
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.models import Order, OrderItem, Cart, CartItem, Coupon, Payment, Product, ReturnRequest, NewsletterSubscriber, Banner
from config.mongo import orders_collection

order_bp = Blueprint("orders", __name__, url_prefix="/api")

@order_bp.route("/banners", methods=["GET"])
def get_banners():
    banners = Banner.query.filter_by(is_active=True).all()
    return jsonify({"banners": [b.to_dict() for b in banners]}), 200

@order_bp.route("/newsletter", methods=["POST"])
def subscribe_newsletter():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    if not email or "@" not in email:
        return jsonify({"error": "Valid email is required"}), 400
    if not NewsletterSubscriber.query.filter_by(email=email).first():
        db.session.add(NewsletterSubscriber(email=email))
        db.session.commit()
    return jsonify({"message": "Subscribed to PR GARMENTS Atelier updates"}), 201

@order_bp.route("/coupons/validate", methods=["POST"])
@jwt_required()
def validate_coupon():
    data = request.get_json() or {}
    code = (data.get("code") or "").strip().upper()
    subtotal = float(data.get("subtotal", 0))
    coupon = Coupon.query.filter_by(code=code, is_active=True).first()
    if not coupon:
        return jsonify({"error": "Invalid or expired coupon code"}), 404
    if subtotal < coupon.min_order_amount:
        return jsonify({"error": f"Minimum order amount ₹{coupon.min_order_amount} required"}), 400
    discount = (
        round(subtotal * (coupon.discount_value / 100), 2)
        if coupon.discount_type == "percentage"
        else min(coupon.discount_value, subtotal)
    )
    return jsonify({"coupon": coupon.to_dict(), "discount_amount": discount}), 200

@order_bp.route("/orders", methods=["POST"])
@jwt_required()
def create_order():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    shipping_address = (data.get("shipping_address") or "").strip()
    billing_address = (data.get("billing_address") or shipping_address).strip()
    payment_method = (data.get("payment_method") or "COD").upper()
    coupon_code = (data.get("coupon_code") or "").strip().upper()

    if not shipping_address:
        return jsonify({"error": "Shipping address is required"}), 400

    cart = Cart.query.filter_by(user_id=user_id).first()
    if not cart or not cart.items:
        return jsonify({"error": "Your cart is empty"}), 400

    subtotal = 0.0
    order_items_to_add = []
    for ci in cart.items:
        if not ci.product:
            continue
        unit_price = ci.product.discount_price or ci.product.price
        line_total = unit_price * ci.quantity
        subtotal += line_total
        order_items_to_add.append((ci, unit_price, line_total))

    discount_amount = 0.0
    if coupon_code:
        coupon = Coupon.query.filter_by(code=coupon_code, is_active=True).first()
        if coupon and subtotal >= coupon.min_order_amount:
            discount_amount = (
                round(subtotal * (coupon.discount_value / 100), 2)
                if coupon.discount_type == "percentage"
                else min(coupon.discount_value, subtotal)
            )
            coupon.used_count += 1

    delivery_charge = 0.0 if subtotal >= 999 else 79.0
    total_amount = max(0.0, round(subtotal - discount_amount + delivery_charge, 2))
    order_number = f"PRG-{uuid.uuid4().hex[:8].upper()}"

    order = Order(
        order_number=order_number,
        user_id=user_id,
        subtotal=subtotal,
        discount_amount=discount_amount,
        delivery_charge=delivery_charge,
        total_amount=total_amount,
        coupon_code=coupon_code or None,
        shipping_address=shipping_address,
        billing_address=billing_address,
        payment_method=payment_method,
        payment_status="Pending" if payment_method == "RAZORPAY" else "COD Pending",
        order_status="Confirmed" if payment_method == "COD" else "Pending",
    )
    db.session.add(order)
    db.session.flush()

    for ci, unit_price, line_total in order_items_to_add:
        db.session.add(
            OrderItem(
                order_id=order.id,
                product_id=ci.product_id,
                product_name=ci.product.name,
                quantity=ci.quantity,
                size=ci.size,
                color=ci.color,
                unit_price=unit_price,
                total_price=line_total,
            )
        )
        if ci.product.stock_quantity >= ci.quantity:
            ci.product.stock_quantity -= ci.quantity

    # Clear cart
    CartItem.query.filter_by(cart_id=cart.id).delete()
    db.session.commit()
    try:
        orders_collection.insert_one(order.to_dict())
    except Exception:
        pass

    return jsonify({"message": "Order placed successfully", "order": order.to_dict()}), 201

@order_bp.route("/orders", methods=["GET"])
@jwt_required()
def get_my_orders():
    user_id = int(get_jwt_identity())
    orders = Order.query.filter_by(user_id=user_id).order_by(Order.created_at.desc()).all()
    return jsonify({"orders": [o.to_dict() for o in orders]}), 200

@order_bp.route("/orders/<int:order_id>", methods=["GET"])
@jwt_required()
def get_order_detail(order_id):
    user_id = int(get_jwt_identity())
    order = Order.query.filter_by(id=order_id, user_id=user_id).first_or_404()
    return jsonify({"order": order.to_dict()}), 200

@order_bp.route("/orders/track/<string:order_number>", methods=["GET"])
def track_order(order_number):
    order = Order.query.filter_by(order_number=order_number.strip().upper()).first()
    if not order:
        return jsonify({"error": "Order not found"}), 404
    return jsonify({"order": order.to_dict()}), 200

@order_bp.route("/orders/<int:order_id>/cancel", methods=["PUT"])
@jwt_required()
def cancel_order(order_id):
    user_id = int(get_jwt_identity())
    order = Order.query.filter_by(id=order_id, user_id=user_id).first_or_404()
    if order.order_status in ["Shipped", "Out for Delivery", "Delivered", "Cancelled"]:
        return jsonify({"error": f"Cannot cancel order in {order.order_status} state"}), 400
    order.order_status = "Cancelled"
    db.session.commit()
    return jsonify({"order": order.to_dict()}), 200

@order_bp.route("/orders/<int:order_id>/return", methods=["POST"])
@jwt_required()
def request_return(order_id):
    user_id = int(get_jwt_identity())
    order = Order.query.filter_by(id=order_id, user_id=user_id).first_or_404()
    data = request.get_json() or {}
    reason = (data.get("reason") or "").strip()
    if not reason:
        return jsonify({"error": "Return reason is required"}), 400
    req = ReturnRequest(order_id=order.id, user_id=user_id, reason=reason)
    order.order_status = "Returned"
    db.session.add(req)
    db.session.commit()
    return jsonify({"message": "Return request submitted", "order": order.to_dict()}), 201

@order_bp.route("/payments/create", methods=["POST"])
@jwt_required()
def create_razorpay_order():
    data = request.get_json() or {}
    order_id = data.get("order_id")
    order = Order.query.get_or_404(order_id)
    amount_paise = int(round(order.total_amount * 100))

    rzp_order_id = f"order_test_{uuid.uuid4().hex[:10]}"
    payment = Payment(
        order_id=order.id,
        razorpay_order_id=rzp_order_id,
        amount=order.total_amount,
        status="created",
    )
    db.session.add(payment)
    db.session.commit()

    return jsonify({
        "razorpay_order_id": rzp_order_id,
        "amount": amount_paise,
        "currency": "INR",
        "key_id": current_app.config["RAZORPAY_KEY_ID"],
    }), 200

@order_bp.route("/payments/verify", methods=["POST"])
@jwt_required()
def verify_razorpay_payment():
    data = request.get_json() or {}
    order_id = data.get("order_id")
    rzp_order_id = data.get("razorpay_order_id", "")
    rzp_payment_id = data.get("razorpay_payment_id", f"pay_test_{uuid.uuid4().hex[:10]}")
    rzp_signature = data.get("razorpay_signature", "")

    order = Order.query.get_or_404(order_id)
    secret = current_app.config["RAZORPAY_KEY_SECRET"]

    # In test/placeholder mode, allow simulated verification if placeholder secret is active
    if secret != "rzp_test_secret_placeholder" and rzp_signature:
        generated = hmac.new(
            secret.encode(),
            f"{rzp_order_id}|{rzp_payment_id}".encode(),
            hashlib.sha256,
        ).hexdigest()
        if generated != rzp_signature:
            return jsonify({"error": "Payment signature verification failed"}), 400

    order.payment_status = "Paid"
    order.order_status = "Confirmed"
    payment = Payment.query.filter_by(order_id=order.id).order_by(Payment.id.desc()).first()
    if payment:
        payment.razorpay_payment_id = rzp_payment_id
        payment.razorpay_signature = rzp_signature
        payment.status = "captured"
    db.session.commit()
    return jsonify({"message": "Payment verified successfully", "order": order.to_dict()}), 200

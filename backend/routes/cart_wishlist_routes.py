from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.models import Cart, CartItem, Wishlist, WishlistItem, Product

cw_bp = Blueprint("cart_wishlist", __name__, url_prefix="/api")

def get_or_create_cart(user_id):
    cart = Cart.query.filter_by(user_id=user_id).first()
    if not cart:
        cart = Cart(user_id=user_id)
        db.session.add(cart)
        db.session.commit()
    return cart

def get_or_create_wishlist(user_id):
    wl = Wishlist.query.filter_by(user_id=user_id).first()
    if not wl:
        wl = Wishlist(user_id=user_id)
        db.session.add(wl)
        db.session.commit()
    return wl

@cw_bp.route("/cart", methods=["GET"])
@jwt_required()
def get_cart():
    user_id = int(get_jwt_identity())
    cart = get_or_create_cart(user_id)
    items = [item.to_dict() for item in cart.items]
    subtotal = sum(
        ((i["product"]["discount_price"] or i["product"]["price"]) * i["quantity"])
        for i in items if i["product"]
    )
    return jsonify({"items": items, "subtotal": subtotal}), 200

@cw_bp.route("/cart", methods=["POST"])
@jwt_required()
def add_to_cart():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    product_id = data.get("product_id")
    quantity = int(data.get("quantity", 1))
    size = data.get("size", "M")
    color = data.get("color", "Black")

    Product.query.get_or_404(product_id)
    cart = get_or_create_cart(user_id)

    existing = CartItem.query.filter_by(
        cart_id=cart.id, product_id=product_id, size=size, color=color
    ).first()
    if existing:
        existing.quantity += quantity
    else:
        db.session.add(CartItem(cart_id=cart.id, product_id=product_id, quantity=quantity, size=size, color=color))
    db.session.commit()
    return get_cart()

@cw_bp.route("/cart/<int:item_id>", methods=["PUT"])
@jwt_required()
def update_cart_item(item_id):
    user_id = int(get_jwt_identity())
    cart = get_or_create_cart(user_id)
    item = CartItem.query.filter_by(id=item_id, cart_id=cart.id).first_or_404()
    data = request.get_json() or {}
    qty = int(data.get("quantity", 1))
    if qty <= 0:
        db.session.delete(item)
    else:
        item.quantity = qty
    db.session.commit()
    return get_cart()

@cw_bp.route("/cart/<int:item_id>", methods=["DELETE"])
@jwt_required()
def remove_cart_item(item_id):
    user_id = int(get_jwt_identity())
    cart = get_or_create_cart(user_id)
    item = CartItem.query.filter_by(id=item_id, cart_id=cart.id).first_or_404()
    db.session.delete(item)
    db.session.commit()
    return get_cart()

@cw_bp.route("/wishlist", methods=["GET"])
@jwt_required()
def get_wishlist():
    user_id = int(get_jwt_identity())
    wl = get_or_create_wishlist(user_id)
    return jsonify({"items": [i.to_dict() for i in wl.items]}), 200

@cw_bp.route("/wishlist", methods=["POST"])
@jwt_required()
def add_to_wishlist():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    product_id = data.get("product_id")
    Product.query.get_or_404(product_id)
    wl = get_or_create_wishlist(user_id)
    if not WishlistItem.query.filter_by(wishlist_id=wl.id, product_id=product_id).first():
        db.session.add(WishlistItem(wishlist_id=wl.id, product_id=product_id))
        db.session.commit()
    return get_wishlist()

@cw_bp.route("/wishlist/<int:item_id>", methods=["DELETE"])
@jwt_required()
def remove_from_wishlist(item_id):
    user_id = int(get_jwt_identity())
    wl = get_or_create_wishlist(user_id)
    item = WishlistItem.query.filter_by(id=item_id, wishlist_id=wl.id).first_or_404()
    db.session.delete(item)
    db.session.commit()
    return get_wishlist()

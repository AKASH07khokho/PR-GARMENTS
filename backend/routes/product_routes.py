import re
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import db
from models.models import Product, ProductImage, Category, Review
from middleware.auth import admin_required

product_bp = Blueprint("products", __name__, url_prefix="/api")

def slugify(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")

@product_bp.route("/categories", methods=["GET"])
def get_categories():
    cats = Category.query.order_by(Category.id.asc()).all()
    return jsonify({"categories": [c.to_dict() for c in cats]}), 200

@product_bp.route("/categories", methods=["POST"])
@admin_required
def create_category():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Category name is required"}), 400
    slug = slugify(name)
    if Category.query.filter_by(slug=slug).first():
        return jsonify({"error": "Category already exists"}), 409
    cat = Category(
        name=name,
        slug=slug,
        description=data.get("description", ""),
        image_url=data.get("image_url", ""),
    )
    db.session.add(cat)
    db.session.commit()
    return jsonify({"category": cat.to_dict()}), 201

@product_bp.route("/products", methods=["GET"])
def get_products():
    query = Product.query.filter_by(is_active=True)

    category = request.args.get("category")
    search = request.args.get("search")
    size = request.args.get("size")
    color = request.args.get("color")
    min_price = request.args.get("min_price", type=float)
    max_price = request.args.get("max_price", type=float)
    new_arrival = request.args.get("new_arrival")
    best_seller = request.args.get("best_seller")
    sort = request.args.get("sort", "name_asc")
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 24, type=int)

    if category and category != "all":
        cat = Category.query.filter(Category.slug == category.lower()).first()
        if cat:
            query = query.filter(Product.category_id == cat.id)

    if search:
        term = f"%{search.strip()}%"
        query = query.filter(db.or_(Product.name.ilike(term), Product.description.ilike(term), Product.sku.ilike(term)))

    if size:
        query = query.filter(Product.sizes.ilike(f"%{size}%"))

    if color:
        query = query.filter(Product.colors.ilike(f"%{color}%"))

    if min_price is not None:
        query = query.filter(db.func.coalesce(Product.discount_price, Product.price) >= min_price)

    if max_price is not None:
        query = query.filter(db.func.coalesce(Product.discount_price, Product.price) <= max_price)

    if new_arrival == "true":
        query = query.filter(Product.is_new_arrival.is_(True))

    if best_seller == "true":
        query = query.filter(Product.is_best_seller.is_(True))

    if sort == "price_asc":
        query = query.order_by(db.func.coalesce(Product.discount_price, Product.price).asc())
    elif sort == "price_desc":
        query = query.order_by(db.func.coalesce(Product.discount_price, Product.price).desc())
    elif sort == "rating":
        query = query.order_by(Product.rating.desc())
    elif sort == "newest":
        query = query.order_by(Product.created_at.desc())
    else:
        query = query.order_by(Product.name.asc())

    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    return jsonify({
        "products": [p.to_dict() for p in paginated.items],
        "total": paginated.total,
        "page": paginated.page,
        "pages": paginated.pages,
    }), 200

@product_bp.route("/products/<int:product_id>", methods=["GET"])
def get_product(product_id):
    product = Product.query.get_or_404(product_id)
    reviews = [r.to_dict() for r in product.reviews if r.is_approved]
    related = (
        Product.query.filter(Product.category_id == product.category_id, Product.id != product.id, Product.is_active.is_(True))
        .limit(4)
        .all()
    )
    return jsonify({
        "product": product.to_dict(),
        "reviews": reviews,
        "related_products": [r.to_dict() for r in related],
    }), 200

@product_bp.route("/products", methods=["POST"])
@admin_required
def create_product():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    if not name or data.get("price") is None:
        return jsonify({"error": "Product name and price are required"}), 400

    base_slug = slugify(name)
    slug = base_slug
    counter = 1
    while Product.query.filter_by(slug=slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    sku = data.get("sku") or f"PRG-{slug[:6].upper()}-{Product.query.count() + 101}"
    product = Product(
        name=name,
        slug=slug,
        description=data.get("description", "Premium PR GARMENTS apparel."),
        category_id=data.get("category_id"),
        brand=data.get("brand", "PR GARMENTS"),
        price=float(data["price"]),
        discount_price=float(data["discount_price"]) if data.get("discount_price") else None,
        sku=sku,
        stock_quantity=int(data.get("stock_quantity", 20)),
        sizes=data.get("sizes", "S,M,L,XL,XXL"),
        colors=data.get("colors", "Black,Cream,White"),
        is_new_arrival=bool(data.get("is_new_arrival", False)),
        is_best_seller=bool(data.get("is_best_seller", False)),
    )
    db.session.add(product)
    db.session.flush()

    images = data.get("images") or []
    if isinstance(images, str):
        images = [images]
    for idx, url in enumerate(images):
        if url:
            db.session.add(ProductImage(product_id=product.id, image_url=url, is_primary=(idx == 0)))

    db.session.commit()
    return jsonify({"product": product.to_dict()}), 201

@product_bp.route("/products/<int:product_id>", methods=["PUT"])
@admin_required
def update_product(product_id):
    product = Product.query.get_or_404(product_id)
    data = request.get_json() or {}
    for field in ["name", "description", "category_id", "brand", "sku", "sizes", "colors"]:
        if field in data:
            setattr(product, field, data[field])
    if "price" in data:
        product.price = float(data["price"])
    if "discount_price" in data:
        product.discount_price = float(data["discount_price"]) if data["discount_price"] else None
    if "stock_quantity" in data:
        product.stock_quantity = int(data["stock_quantity"])
    for bfield in ["is_new_arrival", "is_best_seller", "is_active"]:
        if bfield in data:
            setattr(product, bfield, bool(data[bfield]))

    db.session.commit()
    return jsonify({"product": product.to_dict()}), 200

@product_bp.route("/products/<int:product_id>", methods=["DELETE"])
@admin_required
def delete_product(product_id):
    product = Product.query.get_or_404(product_id)
    db.session.delete(product)
    db.session.commit()
    return jsonify({"message": "Product deleted"}), 200

@product_bp.route("/products/<int:product_id>/reviews", methods=["POST"])
@jwt_required()
def add_review(product_id):
    user_id = int(get_jwt_identity())
    product = Product.query.get_or_404(product_id)
    data = request.get_json() or {}
    rating = int(data.get("rating", 5))
    comment = (data.get("comment") or "").strip()
    if rating < 1 or rating > 5:
        return jsonify({"error": "Rating must be between 1 and 5"}), 400

    review = Review(product_id=product.id, user_id=user_id, rating=rating, comment=comment)
    db.session.add(review)
    db.session.flush()

    all_reviews = Review.query.filter_by(product_id=product.id, is_approved=True).all()
    product.review_count = len(all_reviews)
    product.rating = round(sum(r.rating for r in all_reviews) / len(all_reviews), 2)
    db.session.commit()
    return jsonify({"review": review.to_dict()}), 201

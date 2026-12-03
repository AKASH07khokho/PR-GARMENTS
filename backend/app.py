import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config.settings import Config
from models import db, bcrypt
from routes.auth_routes import auth_bp
from routes.product_routes import product_bp
from routes.cart_wishlist_routes import cw_bp
from routes.order_payment_routes import order_bp
from routes.admin_routes import admin_bp
from utils.seed import seed_database

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)
    bcrypt.init_app(app)
    JWTManager(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(product_bp)
    app.register_blueprint(cw_bp)
    app.register_blueprint(order_bp)
    app.register_blueprint(admin_bp)

    @app.route("/", methods=["GET"])
    def index():
        return jsonify({
            "status": "running",
            "brand": "PR GARMENTS API",
            "endpoints": ["/api/health", "/api/products", "/api/admin/pr-garments"],
        }), 200

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({"status": "ok", "brand": "PR GARMENTS"}), 200

    with app.app_context():
        db.create_all()
        seed_database()

    return app

app = create_app()

if __name__ == "__main__":
    app.run(host="localhost", debug=True, port=5000)

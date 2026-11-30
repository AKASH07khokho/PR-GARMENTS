from models import db, bcrypt
from models.models import User, Category, Product, ProductImage, Coupon, Banner, Review

def seed_database():
    if not Category.query.first():
        _seed_initial_data()
    _seed_extra_silhouettes()

def _seed_extra_silhouettes():
    cat_men = Category.query.filter_by(slug="men").first()
    if not cat_men:
        return
    extra_products = [
        {
            "name": "Minimalist Cotton Shorts",
            "slug": "minimalist-cotton-shorts",
            "description": "Above-knee tailored shorts crafted from breathable 260 GSM organic cotton twill with an elasticated drawstring waist.",
            "category_id": cat_men.id,
            "price": 899,
            "discount_price": 699,
            "sku": "PRG-MEN-008",
            "stock_quantity": 42,
            "sizes": "S,M,L,XL,XXL",
            "colors": "Beige,Black,Cream",
            "rating": 4.7,
            "review_count": 21,
            "is_new_arrival": True,
            "is_best_seller": False,
            "images": [
                "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=800&q=80",
            ],
        },
    ]
    for p_data in extra_products:
        if Product.query.filter_by(sku=p_data["sku"]).first():
            continue
        imgs = p_data.pop("images")
        product = Product(**p_data)
        db.session.add(product)
        db.session.flush()
        for idx, url in enumerate(imgs):
            db.session.add(ProductImage(product_id=product.id, image_url=url, is_primary=(idx == 0)))

    cat_women = Category.query.filter_by(slug="women").first()
    if cat_women and not Product.query.filter_by(sku="PRG-WOM-004").first():
        women_tee = Product(
            name="Modern Relaxed Women's T-Shirt",
            slug="modern-relaxed-womens-t-shirt",
            description="Minimalist modern-fit women's t-shirt in ultra-soft 220 GSM organic cotton with a clean crew neckline and effortless drape.",
            category_id=cat_women.id,
            price=899,
            discount_price=699,
            sku="PRG-WOM-004",
            stock_quantity=36,
            sizes="S,M,L,XL",
            colors="White,Cream,Black,Beige",
            rating=4.9,
            review_count=19,
            is_new_arrival=True,
            is_best_seller=True,
        )
        db.session.add(women_tee)
        db.session.flush()
        db.session.add(ProductImage(
            product_id=women_tee.id,
            image_url="https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80",
            is_primary=True,
        ))

    men_tees_300 = [
        ("Stay Cool Graphic T-Shirt", "stay-cool-graphic-t-shirt", "PRG-MEN-009", "/images/tees/tee1.jpg", "Neon Green,Black"),
        ("Hard Work & Stay Humble T-Shirt", "hard-work-stay-humble-t-shirt", "PRG-MEN-010", "/images/tees/tee2.jpg", "Brown,Black"),
        ("Crimson Smoke Gradient T-Shirt", "crimson-smoke-gradient-t-shirt", "PRG-MEN-011", "/images/tees/tee3.jpg", "Black,White,Red"),
        ("Monochrome Brushstroke T-Shirt", "monochrome-brushstroke-t-shirt", "PRG-MEN-012", "/images/tees/tee4.jpg", "White,Black"),
        ("Legendary Flame Street T-Shirt", "legendary-flame-street-t-shirt", "PRG-MEN-013", "/images/tees/tee5.jpg", "White,Black"),
        ("Crimson Flame Atelier T-Shirt", "crimson-flame-atelier-t-shirt", "PRG-MEN-014", "/images/tees/tee6.jpg", "Cream,Red"),
    ]
    for name, slug, sku, img_url, colors in men_tees_300:
        if Product.query.filter_by(sku=sku).first():
            continue
        p = Product(
            name=name,
            slug=slug,
            description="Contemporary streetwear graphic t-shirt in breathable cotton jersey.",
            category_id=cat_men.id,
            price=350,
            discount_price=300,
            sku=sku,
            stock_quantity=50,
            sizes="S,M,L,XL,XXL",
            colors=colors,
            rating=4.8,
            review_count=12,
            is_new_arrival=True,
            is_best_seller=True,
        )
        db.session.add(p)
        db.session.flush()
        db.session.add(ProductImage(product_id=p.id, image_url=img_url, is_primary=True))

    cat_kids = Category.query.filter_by(slug="kids").first()
    if cat_kids:
        kids_items = [
            ("Kids Bright Minds Graphic Tee", "kids-bright-minds-graphic-tee", "PRG-KID-003", "/images/kids/kid1.jpg", 499, 399, "Cream,Yellow"),
            ("Kids Sunshine Bow Graphic Tee", "kids-sunshine-bow-graphic-tee", "PRG-KID-004", "/images/kids/kid2.jpg", 499, 399, "Yellow,Cream"),
            ("Kids Brave Oversized Co-ord Set", "kids-brave-oversized-coord-set", "PRG-KID-005", "/images/kids/kid3.jpg", 899, 699, "Navy,Black"),
            ("Kids No Rules Tee & Shorts Set", "kids-no-rules-tee-shorts-set", "PRG-KID-006", "/images/kids/kid4.jpg", 799, 599, "White,Black"),
            ("Kids DSM Pocket Tee & Cargo Set", "kids-dsm-pocket-tee-cargo-set", "PRG-KID-007", "/images/kids/kid5.jpg", 849, 649, "Red,Navy"),
            ("Kids Plaid Shirt & Cargo Pants", "kids-plaid-shirt-cargo-pants", "PRG-KID-008", "/images/kids/kid6.jpg", 999, 799, "Beige,Brown"),
        ]
        for name, slug, sku, img_url, price, d_price, colors in kids_items:
            if Product.query.filter_by(sku=sku).first():
                continue
            kp = Product(
                name=name,
                slug=slug,
                description="Soft, breathable organic cotton kidswear designed for comfort and everyday play.",
                category_id=cat_kids.id,
                price=price,
                discount_price=d_price,
                sku=sku,
                stock_quantity=40,
                sizes="S,M,L",
                colors=colors,
                rating=4.9,
                review_count=15,
                is_new_arrival=True,
                is_best_seller=True,
            )
            db.session.add(kp)
            db.session.flush()
            db.session.add(ProductImage(product_id=kp.id, image_url=img_url, is_primary=True))

    if cat_women:
        saree_items = [
            ("Aqua Lime Ombre Saree", "aqua-lime-ombre-saree", "PRG-WOM-005", "/images/women/saree1.jpg", "Aqua,Lime"),
            ("Lavender Embroidered Saree", "lavender-embroidered-saree", "PRG-WOM-006", "/images/women/saree2.jpg", "Lavender,Purple"),
            ("Royal Plum Festive Saree", "royal-plum-festive-saree", "PRG-WOM-007", "/images/women/saree3.jpg", "Plum,Purple"),
            ("Coffee Heritage Print Saree", "coffee-heritage-print-saree", "PRG-WOM-008", "/images/women/saree4.jpg", "Coffee,Beige"),
            ("Teal Mirror Work Saree", "teal-mirror-work-saree", "PRG-WOM-009", "/images/women/saree5.jpg", "Teal,Blue"),
            ("Magenta Floral Organza Saree", "magenta-floral-organza-saree", "PRG-WOM-010", "/images/women/saree6.jpg", "Magenta,Pink"),
            ("Crimson Block Print Saree", "crimson-block-print-saree", "PRG-WOM-011", "/images/women/saree7.jpg", "Crimson,Maroon"),
        ]
        for name, slug, sku, img_url, colors in saree_items:
            if Product.query.filter_by(sku=sku).first():
                continue
            sp = Product(
                name=name,
                slug=slug,
                description="Graceful ethnic saree & festive drape crafted in lightweight breathable fabric.",
                category_id=cat_women.id,
                price=899,
                discount_price=799,
                sku=sku,
                stock_quantity=30,
                sizes="S,M,L,XL,XXL",
                colors=colors,
                rating=4.9,
                review_count=18,
                is_new_arrival=True,
                is_best_seller=True,
            )
            db.session.add(sp)
            db.session.flush()
            db.session.add(ProductImage(product_id=sp.id, image_url=img_url, is_primary=True))

    men_lowers_299 = [
        ("White Flame Wide-Leg Lower", "white-flame-wide-leg-lower", "PRG-MEN-015", "/images/lowers/lower1.jpg", "White,Black"),
        ("Ice Blue Stripe Bootcut Lower", "ice-blue-stripe-bootcut-lower", "PRG-MEN-016", "/images/lowers/lower2.jpg", "White,Blue"),
        ("Classic Black Three-Stripe Lower", "classic-black-three-stripe-lower", "PRG-MEN-017", "/images/lowers/lower3.jpg", "Black,White"),
        ("Crimson Panel Track Lower", "crimson-panel-track-lower", "PRG-MEN-018", "/images/lowers/lower4.jpg", "White,Red,Black"),
        ("Cream Contrast Stripe Lower", "cream-contrast-stripe-lower", "PRG-MEN-019", "/images/lowers/lower5.jpg", "Cream,Black"),
        ("Beige & Black Track Lower", "beige-black-track-lower", "PRG-MEN-020", "/images/lowers/lower6.jpg", "Beige,Black"),
    ]
    for name, slug, sku, img_url, colors in men_lowers_299:
        if Product.query.filter_by(sku=sku).first():
            continue
        lp = Product(
            name=name,
            slug=slug,
            description="Comfortable athletic & streetwear lower with elasticated drawstring waist and relaxed drape.",
            category_id=cat_men.id,
            price=349,
            discount_price=299,
            sku=sku,
            stock_quantity=45,
            sizes="S,M,L,XL,XXL",
            colors=colors,
            rating=4.8,
            review_count=14,
            is_new_arrival=True,
            is_best_seller=True,
        )
        db.session.add(lp)
        db.session.flush()
        db.session.add(ProductImage(product_id=lp.id, image_url=img_url, is_primary=True))

    men_pants_699 = [
        ("Acid Wash Cargo Denim Pant", "acid-wash-cargo-denim-pant", "PRG-MEN-021", "/images/pants/pant1.jpg", "Grey,Black"),
        ("Charcoal Straight Fit Denim Pant", "charcoal-straight-fit-denim-pant", "PRG-MEN-022", "/images/pants/pant2.jpg", "Charcoal,Black"),
        ("Black Distressed Paint Denim Pant", "black-distressed-paint-denim-pant", "PRG-MEN-023", "/images/pants/pant3.jpg", "Black"),
        ("Washed Grey Multi-Pocket Cargo Pant", "washed-grey-multi-pocket-cargo-pant", "PRG-MEN-024", "/images/pants/pant4.jpg", "Grey,Charcoal"),
        ("Light Blue Ripped Slim Denim Pant", "light-blue-ripped-slim-denim-pant", "PRG-MEN-025", "/images/pants/pant5.jpg", "Blue,Indigo"),
        ("Classic Ice Blue Tapered Pant", "classic-ice-blue-tapered-pant", "PRG-MEN-026", "/images/pants/pant6.jpg", "Ice Blue,Indigo"),
    ]
    for name, slug, sku, img_url, colors in men_pants_699:
        if Product.query.filter_by(sku=sku).first():
            continue
        pp = Product(
            name=name,
            slug=slug,
            description="Premium structured denim & cargo pant with tailored fit and durable stitching.",
            category_id=cat_men.id,
            price=999,
            discount_price=699,
            sku=sku,
            stock_quantity=35,
            sizes="S,M,L,XL,XXL",
            colors=colors,
            rating=4.8,
            review_count=17,
            is_new_arrival=True,
            is_best_seller=True,
        )
        db.session.add(pp)
        db.session.flush()
        db.session.add(ProductImage(product_id=pp.id, image_url=img_url, is_primary=True))

    db.session.commit()

def _seed_initial_data():

    # 1. Users (Admin & Demo Customer)
    admin = User(
        name="PR Admin",
        email="admin@prgarments.com",
        password_hash=bcrypt.generate_password_hash("Admin@123").decode("utf-8"),
        phone="+91 9876543210",
        role="admin",
    )
    customer = User(
        name="Aarav Sharma",
        email="customer@prgarments.com",
        password_hash=bcrypt.generate_password_hash("Customer@123").decode("utf-8"),
        phone="+91 9876501234",
        role="customer",
    )
    db.session.add_all([admin, customer])
    db.session.flush()

    # 2. Categories
    cat_men = Category(
        name="Men",
        slug="men",
        description="Refined everyday essentials and tailored silhouettes for men.",
        image_url="https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=80",
    )
    cat_women = Category(
        name="Women",
        slug="women",
        description="Effortless luxury, breathable fabrics, and modern elegance for women.",
        image_url="https://images.unsplash.com/photo-1483985988635-76728e1935b8?auto=format&fit=crop&w=800&q=80",
    )
    cat_kids = Category(
        name="Kids",
        slug="kids",
        description="Soft organic cotton and playful comfort for kids.",
        image_url="https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
    )
    db.session.add_all([cat_men, cat_women, cat_kids])
    db.session.flush()

    # 3. Sample Products
    products_data = [
        # Men
        {
            "name": "Premium Cotton T-Shirt",
            "slug": "premium-cotton-t-shirt",
            "description": "Crafted from 100% combed organic cotton (220 GSM), this breathable crew-neck tee delivers a tailored drape and lasting softness.",
            "category_id": cat_men.id,
            "price": 799,
            "discount_price": 599,
            "sku": "PRG-MEN-001",
            "stock_quantity": 45,
            "sizes": "S,M,L,XL,XXL",
            "colors": "Black,Cream,White,Beige",
            "rating": 4.8,
            "review_count": 24,
            "is_new_arrival": True,
            "is_best_seller": True,
            "images": [
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80",
            ],
        },
        {
            "name": "Oversized Black T-Shirt",
            "slug": "oversized-black-t-shirt",
            "description": "Heavyweight 240 GSM drop-shoulder oversized tee in deep jet black. Designed for a relaxed, contemporary streetwear silhouette.",
            "category_id": cat_men.id,
            "price": 999,
            "discount_price": 799,
            "sku": "PRG-MEN-002",
            "stock_quantity": 38,
            "sizes": "S,M,L,XL,XXL",
            "colors": "Black,Charcoal,Cream",
            "rating": 4.9,
            "review_count": 41,
            "is_new_arrival": True,
            "is_best_seller": True,
            "images": [
                "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=800&q=80",
            ],
        },
        {
            "name": "Casual Shirt",
            "slug": "casual-shirt",
            "description": "Linen-cotton blend button-down casual shirt with mother-of-pearl buttons. Ideal for effortless day-to-evening styling.",
            "category_id": cat_men.id,
            "price": 1299,
            "discount_price": 999,
            "sku": "PRG-MEN-003",
            "stock_quantity": 30,
            "sizes": "S,M,L,XL,XXL",
            "colors": "Beige,White,Black",
            "rating": 4.7,
            "review_count": 19,
            "is_new_arrival": False,
            "is_best_seller": True,
            "images": [
                "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
            ],
        },
        {
            "name": "Denim Jeans",
            "slug": "denim-jeans",
            "description": "Slim-tapered selvedge-inspired denim with subtle stretch for all-day comfort and a clean, structured finish.",
            "category_id": cat_men.id,
            "price": 1899,
            "discount_price": 1499,
            "sku": "PRG-MEN-004",
            "stock_quantity": 22,
            "sizes": "S,M,L,XL,XXL",
            "colors": "Indigo,Black",
            "rating": 4.6,
            "review_count": 31,
            "is_new_arrival": False,
            "is_best_seller": True,
            "images": [
                "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=800&q=80",
            ],
        },
        {
            "name": "Hoodie",
            "slug": "luxury-fleece-hoodie",
            "description": "Ultra-soft 380 GSM brushed fleece hoodie with double-lined hood and minimalist tonal branding.",
            "category_id": cat_men.id,
            "price": 1699,
            "discount_price": 1299,
            "sku": "PRG-MEN-005",
            "stock_quantity": 18,
            "sizes": "S,M,L,XL,XXL",
            "colors": "Black,Beige,Cream",
            "rating": 4.9,
            "review_count": 28,
            "is_new_arrival": True,
            "is_best_seller": False,
            "images": [
                "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80",
            ],
        },
        # Women
        {
            "name": "Casual Kurti",
            "slug": "casual-kurti",
            "description": "Breathable handloom-inspired cotton kurti with delicate minimalist embroidery and side slits for graceful movement.",
            "category_id": cat_women.id,
            "price": 1199,
            "discount_price": 899,
            "sku": "PRG-WOM-001",
            "stock_quantity": 34,
            "sizes": "S,M,L,XL,XXL",
            "colors": "Cream,Beige,White",
            "rating": 4.8,
            "review_count": 37,
            "is_new_arrival": True,
            "is_best_seller": True,
            "images": [
                "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
            ],
        },
        {
            "name": "Designer Top",
            "slug": "designer-top",
            "description": "Structured yet fluid satin-matte blouse with pleated cuffs. Elevates both tailored trousers and casual denim.",
            "category_id": cat_women.id,
            "price": 1099,
            "discount_price": 799,
            "sku": "PRG-WOM-002",
            "stock_quantity": 27,
            "sizes": "S,M,L,XL",
            "colors": "White,Black,Beige",
            "rating": 4.7,
            "review_count": 22,
            "is_new_arrival": True,
            "is_best_seller": False,
            "images": [
                "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=800&q=80",
            ],
        },
        {
            "name": "Cotton Dress",
            "slug": "cotton-dress",
            "description": "A-line midi cotton dress in warm cream with concealed pockets and an adjustable waist tie.",
            "category_id": cat_women.id,
            "price": 1599,
            "discount_price": 1299,
            "sku": "PRG-WOM-003",
            "stock_quantity": 20,
            "sizes": "S,M,L,XL",
            "colors": "Cream,Beige,Black",
            "rating": 4.9,
            "review_count": 45,
            "is_new_arrival": False,
            "is_best_seller": True,
            "images": [
                "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80",
            ],
        },
        # Kids
        {
            "name": "Kids T-Shirt",
            "slug": "kids-t-shirt",
            "description": "Ultra-gentle 100% organic cotton tee designed for sensitive skin and active play.",
            "category_id": cat_kids.id,
            "price": 499,
            "discount_price": 399,
            "sku": "PRG-KID-001",
            "stock_quantity": 50,
            "sizes": "S,M,L",
            "colors": "White,Cream,Black",
            "rating": 4.8,
            "review_count": 18,
            "is_new_arrival": True,
            "is_best_seller": False,
            "images": [
                "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80",
            ],
        },
        {
            "name": "Kids Casual Wear",
            "slug": "kids-casual-wear",
            "description": "Coordinated two-piece casual set in soft French terry cotton. Easy to wash, durable, and stylish.",
            "category_id": cat_kids.id,
            "price": 799,
            "discount_price": 599,
            "sku": "PRG-KID-002",
            "stock_quantity": 32,
            "sizes": "S,M,L",
            "colors": "Beige,Cream,Black",
            "rating": 4.7,
            "review_count": 14,
            "is_new_arrival": False,
            "is_best_seller": True,
            "images": [
                "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80",
            ],
        },
    ]

    for p_data in products_data:
        imgs = p_data.pop("images")
        product = Product(**p_data)
        db.session.add(product)
        db.session.flush()
        for idx, url in enumerate(imgs):
            db.session.add(ProductImage(product_id=product.id, image_url=url, is_primary=(idx == 0)))

        # Add a sample review
        db.session.add(
            Review(
                product_id=product.id,
                user_id=customer.id,
                rating=5,
                comment="Exceptional fabric quality and tailored fit. Truly feels like a luxury international brand.",
                is_approved=True,
            )
        )

    # 4. Coupons
    db.session.add_all([
        Coupon(code="PR10", discount_type="percentage", discount_value=10, min_order_amount=999, is_active=True),
        Coupon(code="WELCOME200", discount_type="fixed", discount_value=200, min_order_amount=1499, is_active=True),
    ])

    # 5. Banners
    db.session.add_all([
        Banner(
            title="The Autumn / Winter Atelier",
            subtitle="Minimalist silhouettes crafted from organic cotton and fine linen.",
            image_url="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80",
            cta_text="Shop Collection",
            cta_link="/shop",
            is_active=True,
        ),
        Banner(
            title="Flat 10% Off Your First Order",
            subtitle="Use code PR10 at checkout on orders above ₹999.",
            image_url="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1600&q=80",
            cta_text="Explore New Arrivals",
            cta_link="/new-arrivals",
            is_active=True,
        ),
    ])

    if cat_women:
        saree_items = [
            ("Aqua Lime Ombre Saree", "aqua-lime-ombre-saree", "PRG-WOM-005", "/images/women/saree1.jpg", "Aqua,Lime"),
            ("Lavender Embroidered Saree", "lavender-embroidered-saree", "PRG-WOM-006", "/images/women/saree2.jpg", "Lavender,Purple"),
            ("Royal Plum Festive Saree", "royal-plum-festive-saree", "PRG-WOM-007", "/images/women/saree3.jpg", "Plum,Purple"),
            ("Coffee Heritage Print Saree", "coffee-heritage-print-saree", "PRG-WOM-008", "/images/women/saree4.jpg", "Coffee,Beige"),
            ("Teal Mirror Work Saree", "teal-mirror-work-saree", "PRG-WOM-009", "/images/women/saree5.jpg", "Teal,Blue"),
            ("Magenta Floral Organza Saree", "magenta-floral-organza-saree", "PRG-WOM-010", "/images/women/saree6.jpg", "Magenta,Pink"),
            ("Crimson Block Print Saree", "crimson-block-print-saree", "PRG-WOM-011", "/images/women/saree7.jpg", "Crimson,Maroon"),
        ]
        for name, slug, sku, img_url, colors in saree_items:
            if Product.query.filter_by(sku=sku).first():
                continue
            sp = Product(
                name=name,
                slug=slug,
                description="Graceful ethnic saree & festive drape crafted in lightweight breathable fabric.",
                category_id=cat_women.id,
                price=899,
                discount_price=799,
                sku=sku,
                stock_quantity=30,
                sizes="S,M,L,XL,XXL",
                colors=colors,
                rating=4.9,
                review_count=18,
                is_new_arrival=True,
                is_best_seller=True,
            )
            db.session.add(sp)
            db.session.flush()
            db.session.add(ProductImage(product_id=sp.id, image_url=img_url, is_primary=True))

    men_lowers_299 = [
        ("White Flame Wide-Leg Lower", "white-flame-wide-leg-lower", "PRG-MEN-015", "/images/lowers/lower1.jpg", "White,Black"),
        ("Ice Blue Stripe Bootcut Lower", "ice-blue-stripe-bootcut-lower", "PRG-MEN-016", "/images/lowers/lower2.jpg", "White,Blue"),
        ("Classic Black Three-Stripe Lower", "classic-black-three-stripe-lower", "PRG-MEN-017", "/images/lowers/lower3.jpg", "Black,White"),
        ("Crimson Panel Track Lower", "crimson-panel-track-lower", "PRG-MEN-018", "/images/lowers/lower4.jpg", "White,Red,Black"),
        ("Cream Contrast Stripe Lower", "cream-contrast-stripe-lower", "PRG-MEN-019", "/images/lowers/lower5.jpg", "Cream,Black"),
        ("Beige & Black Track Lower", "beige-black-track-lower", "PRG-MEN-020", "/images/lowers/lower6.jpg", "Beige,Black"),
    ]
    for name, slug, sku, img_url, colors in men_lowers_299:
        if Product.query.filter_by(sku=sku).first():
            continue
        lp = Product(
            name=name,
            slug=slug,
            description="Comfortable athletic & streetwear lower with elasticated drawstring waist and relaxed drape.",
            category_id=cat_men.id,
            price=349,
            discount_price=299,
            sku=sku,
            stock_quantity=45,
            sizes="S,M,L,XL,XXL",
            colors=colors,
            rating=4.8,
            review_count=14,
            is_new_arrival=True,
            is_best_seller=True,
        )
        db.session.add(lp)
        db.session.flush()
        db.session.add(ProductImage(product_id=lp.id, image_url=img_url, is_primary=True))

    men_pants_699 = [
        ("Acid Wash Cargo Denim Pant", "acid-wash-cargo-denim-pant", "PRG-MEN-021", "/images/pants/pant1.jpg", "Grey,Black"),
        ("Charcoal Straight Fit Denim Pant", "charcoal-straight-fit-denim-pant", "PRG-MEN-022", "/images/pants/pant2.jpg", "Charcoal,Black"),
        ("Black Distressed Paint Denim Pant", "black-distressed-paint-denim-pant", "PRG-MEN-023", "/images/pants/pant3.jpg", "Black"),
        ("Washed Grey Multi-Pocket Cargo Pant", "washed-grey-multi-pocket-cargo-pant", "PRG-MEN-024", "/images/pants/pant4.jpg", "Grey,Charcoal"),
        ("Light Blue Ripped Slim Denim Pant", "light-blue-ripped-slim-denim-pant", "PRG-MEN-025", "/images/pants/pant5.jpg", "Blue,Indigo"),
        ("Classic Ice Blue Tapered Pant", "classic-ice-blue-tapered-pant", "PRG-MEN-026", "/images/pants/pant6.jpg", "Ice Blue,Indigo"),
    ]
    for name, slug, sku, img_url, colors in men_pants_699:
        if Product.query.filter_by(sku=sku).first():
            continue
        pp = Product(
            name=name,
            slug=slug,
            description="Premium structured denim & cargo pant with tailored fit and durable stitching.",
            category_id=cat_men.id,
            price=999,
            discount_price=699,
            sku=sku,
            stock_quantity=35,
            sizes="S,M,L,XL,XXL",
            colors=colors,
            rating=4.8,
            review_count=17,
            is_new_arrival=True,
            is_best_seller=True,
        )
        db.session.add(pp)
        db.session.flush()
        db.session.add(ProductImage(product_id=pp.id, image_url=img_url, is_primary=True))

    db.session.commit()

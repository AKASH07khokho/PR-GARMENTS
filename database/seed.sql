-- PR GARMENTS Seed Data
INSERT INTO categories (name, slug, description) VALUES
('Men', 'men', 'Timeless menswear crafted with premium fabrics.'),
('Women', 'women', 'Effortless elegance and modern silhouettes for women.'),
('Kids', 'kids', 'Comfortable, durable, and stylish essentials for kids.');

INSERT INTO coupons (code, discount_type, discount_value, min_order_amount, is_active) VALUES
('PR10', 'percentage', 10.00, 999.00, TRUE),
('WELCOME200', 'fixed', 200.00, 1499.00, TRUE);

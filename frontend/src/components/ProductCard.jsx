import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';

const resolveImg = (url) => {
  if (!url) return 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80';
  return url.startsWith('/images/') ? `${import.meta.env.BASE_URL}${url.slice(1)}` : url;
};

export default function ProductCard({ product }) {
  const { addToCart, addToWishlist } = useCart();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const primaryImage = resolveImg(product.images?.[0]?.image_url);
  const displayPrice = product.discount_price || product.price;
  const hasDiscount = product.discount_price && product.discount_price < product.price;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    const res = await addToCart(product.id, 1, product.sizes?.[0] || 'M', product.colors?.[0] || 'Black', product);
    if (res?.requireAuth) return navigate('/login');
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    const res = await addToWishlist(product.id, product);
    if (res?.requireAuth) navigate('/login');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="group bg-white border border-[#E6DEC8]/70 overflow-hidden flex flex-col"
    >
      <Link to={`/product/${product.id}`} className="relative aspect-[3/4] overflow-hidden bg-[#F8F5F0]">
        <img
          src={primaryImage}
          alt={product.name}
          className="w-full h-full object-cover transition-all duration-700 group-hover:scale-105"
        />
        {product.images?.[1]?.image_url && (
          <img
            src={resolveImg(product.images[1].image_url)}
            alt={`${product.name} alternate view`}
            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-700"
          />
        )}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.is_new_arrival && (
            <span className="bg-[#0E0E0E] text-[#F8F5F0] text-[10px] uppercase tracking-widest px-2.5 py-1">
              New
            </span>
          )}
          {product.is_best_seller && (
            <span className="bg-[#E6DEC8] text-[#0E0E0E] text-[10px] uppercase tracking-widest px-2.5 py-1 font-medium">
              Best Seller
            </span>
          )}
        </div>
        <button
          onClick={handleWishlist}
          aria-label="Add to wishlist"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center text-[#0E0E0E] hover:bg-[#0E0E0E] hover:text-white transition-colors"
        >
          <Heart className="w-4 h-4" />
        </button>
        <button
          onClick={handleQuickAdd}
          className="absolute bottom-3 left-3 right-3 bg-[#0E0E0E]/90 text-[#F8F5F0] py-2.5 text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-[#0E0E0E]"
        >
          {added ? <><Check className="w-3.5 h-3.5" /> Added to Bag</> : <><ShoppingBag className="w-3.5 h-3.5" /> Quick Add</>}
        </button>
      </Link>

      <div className="p-4 flex flex-col flex-1 justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mb-1">
            {product.category_name || 'PR GARMENTS'}
          </p>
          <Link to={`/product/${product.id}`} className="font-serif text-base text-[#0E0E0E] hover:underline line-clamp-1">
            {product.name}
          </Link>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-medium text-sm text-[#0E0E0E]">₹{displayPrice}</span>
            {hasDiscount && (
              <span className="text-xs text-neutral-400 line-through">₹{product.price}</span>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-neutral-600">
            <Star className="w-3.5 h-3.5 fill-[#0E0E0E] text-[#0E0E0E]" />
            <span>{product.rating}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

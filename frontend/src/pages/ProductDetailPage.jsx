import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Star, Check } from 'lucide-react';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import { FALLBACK_PRODUCTS } from '../data/fallbackProducts';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, addToWishlist } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [size, setSize] = useState('M');
  const [color, setColor] = useState('Black');
  const [addedMsg, setAddedMsg] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then(({ data }) => {
        setProduct(data.product);
        setReviews(data.reviews || []);
        setRelated(data.related_products || []);
        setSize(data.product.sizes?.[0] || 'M');
        setColor(data.product.colors?.[0] || 'Black');
        setSelectedImage(0);
      })
      .catch(() => {
        const found = FALLBACK_PRODUCTS.find((p) => p.id === Number(id)) || FALLBACK_PRODUCTS[0];
        setProduct(found);
        setReviews([]);
        setRelated(FALLBACK_PRODUCTS.filter((p) => p.category_slug === found.category_slug && p.id !== found.id).slice(0, 4));
        setSize(found.sizes?.[0] || 'M');
        setColor(found.colors?.[0] || 'Black');
        setSelectedImage(0);
      });
  }, [id]);

  if (!product) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm uppercase tracking-widest">Loading piece...</div>;
  }

  const images = product.images?.length ? product.images : [{ image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80' }];
  const displayPrice = product.discount_price || product.price;

  const handleAddToCart = async () => {
    const res = await addToCart(product.id, 1, size, color);
    if (res?.requireAuth) return navigate('/login');
    setAddedMsg('Added to your shopping bag');
    setTimeout(() => setAddedMsg(''), 2500);
  };

  const handleWishlist = async () => {
    const res = await addToWishlist(product.id);
    if (res?.requireAuth) return navigate('/login');
    setAddedMsg('Saved to your wishlist');
    setTimeout(() => setAddedMsg(''), 2500);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    const { data } = await api.post(`/products/${product.id}/reviews`, { rating: reviewRating, comment: reviewText });
    setReviews([data.review, ...reviews]);
    setReviewText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-[3/4] bg-white border border-[#E6DEC8] overflow-hidden">
            <img src={images[selectedImage]?.image_url} alt={product.name} className="w-full h-full object-cover" />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-24 border overflow-hidden ${selectedImage === idx ? 'border-[#0E0E0E]' : 'border-[#E6DEC8]'}`}
                >
                  <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">{product.category_name} • SKU {product.sku}</p>
          <h1 className="font-serif text-3xl sm:text-4xl mt-2 mb-3">{product.name}</h1>

          <div className="flex items-center gap-4 mb-6">
            <span className="text-2xl font-medium">₹{displayPrice}</span>
            {product.discount_price && (
              <span className="text-base text-neutral-400 line-through">₹{product.price}</span>
            )}
            <span className="flex items-center gap-1 text-xs bg-[#E6DEC8]/60 px-2.5 py-1">
              <Star className="w-3.5 h-3.5 fill-[#0E0E0E]" /> {product.rating} ({reviews.length} reviews)
            </span>
          </div>

          <p className="text-sm text-neutral-700 leading-relaxed mb-8">{product.description}</p>

          {/* Size */}
          <div className="mb-6">
            <p className="text-xs uppercase tracking-widest font-medium mb-2.5">Select Size</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`px-4 py-2 text-xs uppercase tracking-wider border ${
                    size === s ? 'bg-[#0E0E0E] text-white border-[#0E0E0E]' : 'bg-white border-[#E6DEC8] hover:border-[#0E0E0E]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div className="mb-8">
            <p className="text-xs uppercase tracking-widest font-medium mb-2.5">Select Color: {color}</p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`px-4 py-2 text-xs uppercase tracking-wider border ${
                    color === c ? 'bg-[#0E0E0E] text-white border-[#0E0E0E]' : 'bg-white border-[#E6DEC8] hover:border-[#0E0E0E]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-[#0E0E0E] text-[#F8F5F0] py-4 text-xs uppercase tracking-[0.22em] font-medium hover:bg-neutral-800 transition-colors flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Bag
            </button>
            <button
              onClick={handleWishlist}
              className="px-5 border border-[#0E0E0E] hover:bg-[#0E0E0E] hover:text-white transition-colors"
              aria-label="Add to wishlist"
            >
              <Heart className="w-5 h-5" />
            </button>
          </div>

          {addedMsg && (
            <p className="mt-4 text-xs uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
              <Check className="w-4 h-4" /> {addedMsg}
            </p>
          )}
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-20 border-t border-[#E6DEC8] pt-12">
        <h2 className="font-serif text-2xl mb-6">Client Reviews</h2>
        <form onSubmit={submitReview} className="bg-white border border-[#E6DEC8] p-6 mb-8 max-w-xl">
          <p className="text-xs uppercase tracking-widest mb-3">Write a Review</p>
          <div className="flex gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} onClick={() => setReviewRating(n)}>
                <Star className={`w-5 h-5 ${n <= reviewRating ? 'fill-[#0E0E0E] text-[#0E0E0E]' : 'text-neutral-300'}`} />
              </button>
            ))}
          </div>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share your experience with this garment..."
            className="w-full border border-[#E6DEC8] p-3 text-sm mb-3 focus:outline-none"
            rows={3}
            required
          />
          <button type="submit" className="bg-[#0E0E0E] text-white px-6 py-2.5 text-xs uppercase tracking-widest">
            Submit Review
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white border border-[#E6DEC8] p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs uppercase tracking-wider font-semibold">{r.user_name}</span>
                <span className="text-xs flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-[#0E0E0E]" /> {r.rating}</span>
              </div>
              <p className="text-sm text-neutral-700">{r.comment}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-20">
          <h2 className="font-serif text-2xl mb-8">You May Also Like</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

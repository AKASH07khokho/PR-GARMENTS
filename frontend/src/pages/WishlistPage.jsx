import { Link, useNavigate } from 'react-router-dom';
import { Heart, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist, addToCart } = useCart();
  const navigate = useNavigate();

  if (wishlistItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <Heart className="w-12 h-12 mx-auto text-neutral-400 mb-4" />
        <h1 className="font-serif text-3xl mb-3">Your Wishlist is Empty</h1>
        <p className="text-sm text-neutral-500 mb-8">Save your favorite PR GARMENTS pieces for later.</p>
        <Link to="/shop" className="bg-[#0E0E0E] text-[#F8F5F0] px-8 py-3.5 text-xs uppercase tracking-[0.2em]">
          Discover Pieces
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-serif text-3xl sm:text-4xl mb-8">My Wishlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {wishlistItems.map((item) => {
          const p = item.product;
          if (!p) return null;
          return (
            <div key={item.id} className="bg-white border border-[#E6DEC8] flex flex-col">
              <Link to={`/product/${p.id}`} className="aspect-[3/4] overflow-hidden bg-[#F8F5F0]">
                <img src={p.images?.[0]?.image_url} alt={p.name} className="w-full h-full object-cover" />
              </Link>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <Link to={`/product/${p.id}`} className="font-serif text-base hover:underline">{p.name}</Link>
                  <p className="text-sm font-medium mt-1">₹{p.discount_price || p.price}</p>
                </div>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={async () => {
                      await addToCart(p.id, 1, p.sizes?.[0] || 'M', p.colors?.[0] || 'Black');
                      await removeFromWishlist(item.id);
                      navigate('/cart');
                    }}
                    className="flex-1 bg-[#0E0E0E] text-white py-2.5 text-xs uppercase tracking-wider flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
                  </button>
                  <button
                    onClick={() => removeFromWishlist(item.id)}
                    className="p-2.5 border border-[#E6DEC8] text-neutral-500 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

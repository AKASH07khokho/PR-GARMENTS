import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cartItems, subtotal, updateQuantity, removeFromCart } = useCart();
  const delivery = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  const total = subtotal + delivery;

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <ShoppingBag className="w-12 h-12 mx-auto text-neutral-400 mb-4" />
        <h1 className="font-serif text-3xl mb-3">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-neutral-500 mb-8">Explore our latest collections and timeless essentials.</p>
        <Link to="/shop" className="bg-[#0E0E0E] text-[#F8F5F0] px-8 py-3.5 text-xs uppercase tracking-[0.2em]">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-serif text-3xl sm:text-4xl mb-8">Shopping Bag</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => {
            const p = item.product;
            if (!p) return null;
            const price = p.discount_price || p.price;
            return (
              <div key={item.id} className="bg-white border border-[#E6DEC8] p-4 flex gap-4 items-center">
                <img
                  src={p.images?.[0]?.image_url}
                  alt={p.name}
                  className="w-20 h-24 object-cover bg-[#F8F5F0]"
                />
                <div className="flex-1">
                  <Link to={`/product/${p.id}`} className="font-serif text-lg hover:underline">{p.name}</Link>
                  <p className="text-xs text-neutral-500 uppercase tracking-wider mt-1">
                    Size: {item.size} • Color: {item.color}
                  </p>
                  <p className="text-sm font-medium mt-2">₹{price}</p>
                </div>
                <div className="flex items-center border border-[#E6DEC8]">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2 hover:bg-[#F8F5F0]">
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-sm">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2 hover:bg-[#F8F5F0]">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="p-2 text-neutral-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="bg-white border border-[#E6DEC8] p-6 h-fit">
          <h2 className="font-serif text-xl mb-4">Order Summary</h2>
          <div className="space-y-3 text-sm border-b border-[#E6DEC8] pb-4 mb-4">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Delivery</span>
              <span>{delivery === 0 ? 'Complimentary' : `₹${delivery}`}</span>
            </div>
          </div>
          <div className="flex justify-between font-medium text-base mb-6">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          <Link
            to="/checkout"
            className="block w-full text-center bg-[#0E0E0E] text-[#F8F5F0] py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-neutral-800 transition-colors"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}

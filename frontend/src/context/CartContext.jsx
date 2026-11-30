import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);

  const fetchCart = async () => {
    if (!user) {
      setCartItems([]);
      setSubtotal(0);
      return;
    }
    try {
      const { data } = await api.get('/cart');
      setCartItems(data.items || []);
      setSubtotal(data.subtotal || 0);
    } catch {
      // ignore
    }
  };

  const fetchWishlist = async () => {
    if (!user) {
      setWishlistItems([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setWishlistItems(data.items || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [user]);

  const addToCart = async (productId, quantity = 1, size = 'M', color = 'Black') => {
    if (!user) return { ok: false, requireAuth: true };
    const { data } = await api.post('/cart', { product_id: productId, quantity, size, color });
    setCartItems(data.items || []);
    setSubtotal(data.subtotal || 0);
    return { ok: true };
  };

  const updateQuantity = async (itemId, quantity) => {
    const { data } = await api.put(`/cart/${itemId}`, { quantity });
    setCartItems(data.items || []);
    setSubtotal(data.subtotal || 0);
  };

  const removeFromCart = async (itemId) => {
    const { data } = await api.delete(`/cart/${itemId}`);
    setCartItems(data.items || []);
    setSubtotal(data.subtotal || 0);
  };

  const addToWishlist = async (productId) => {
    if (!user) return { ok: false, requireAuth: true };
    const { data } = await api.post('/wishlist', { product_id: productId });
    setWishlistItems(data.items || []);
    return { ok: true };
  };

  const removeFromWishlist = async (itemId) => {
    const { data } = await api.delete(`/wishlist/${itemId}`);
    setWishlistItems(data.items || []);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        wishlistItems,
        subtotal,
        cartCount: cartItems.reduce((sum, i) => sum + i.quantity, 0),
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        addToWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

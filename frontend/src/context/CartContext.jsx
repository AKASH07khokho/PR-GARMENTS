import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';
import { FALLBACK_PRODUCTS } from '../data/fallbackProducts';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('prg_guest_cart') || '[]'); } catch { return []; }
  });
  const [wishlistItems, setWishlistItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('prg_guest_wishlist') || '[]'); } catch { return []; }
  });
  const [subtotal, setSubtotal] = useState(0);

  const calcSubtotal = (items) =>
    items.reduce((sum, i) => sum + ((i.product?.discount_price || i.product?.price || 0) * i.quantity), 0);

  useEffect(() => {
    setSubtotal(calcSubtotal(cartItems));
    if (!user) localStorage.setItem('prg_guest_cart', JSON.stringify(cartItems));
  }, [cartItems, user]);

  useEffect(() => {
    if (!user) localStorage.setItem('prg_guest_wishlist', JSON.stringify(wishlistItems));
  }, [wishlistItems, user]);

  const fetchCart = async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/cart');
      setCartItems(data.items || []);
      setSubtotal(data.subtotal || 0);
    } catch {
      // keep current state
    }
  };

  const fetchWishlist = async () => {
    if (!user) return;
    try {
      const { data } = await api.get('/wishlist');
      setWishlistItems(data.items || []);
    } catch {
      // keep current state
    }
  };

  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [user]);

  const addToCart = async (productId, quantity = 1, size = 'M', color = 'Black', productObj = null) => {
    if (user) {
      try {
        const { data } = await api.post('/cart', { product_id: productId, quantity, size, color });
        setCartItems(data.items || []);
        setSubtotal(data.subtotal || 0);
        return { ok: true };
      } catch {
        // fallback to local
      }
    }
    const prod = productObj || FALLBACK_PRODUCTS.find((p) => p.id === Number(productId));
    if (!prod) return { ok: false };
    setCartItems((prev) => {
      const idx = prev.findIndex((i) => i.product_id === prod.id && i.size === size && i.color === color);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + quantity };
        return copy;
      }
      return [...prev, { id: Date.now(), product_id: prod.id, quantity, size, color, product: prod }];
    });
    return { ok: true };
  };

  const updateQuantity = async (itemId, quantity) => {
    if (user) {
      try {
        const { data } = await api.put(`/cart/${itemId}`, { quantity });
        setCartItems(data.items || []);
        setSubtotal(data.subtotal || 0);
        return;
      } catch {
        // fallback
      }
    }
    setCartItems((prev) =>
      quantity <= 0 ? prev.filter((i) => i.id !== itemId) : prev.map((i) => (i.id === itemId ? { ...i, quantity } : i))
    );
  };

  const removeFromCart = async (itemId) => {
    if (user) {
      try {
        const { data } = await api.delete(`/cart/${itemId}`);
        setCartItems(data.items || []);
        setSubtotal(data.subtotal || 0);
        return;
      } catch {
        // fallback
      }
    }
    setCartItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const addToWishlist = async (productId, productObj = null) => {
    if (user) {
      try {
        const { data } = await api.post('/wishlist', { product_id: productId });
        setWishlistItems(data.items || []);
        return { ok: true };
      } catch {
        // fallback
      }
    }
    const prod = productObj || FALLBACK_PRODUCTS.find((p) => p.id === Number(productId));
    if (!prod) return { ok: false };
    setWishlistItems((prev) => (prev.some((i) => i.product_id === prod.id) ? prev : [...prev, { id: Date.now(), product_id: prod.id, product: prod }]));
    return { ok: true };
  };

  const removeFromWishlist = async (itemId) => {
    if (user) {
      try {
        const { data } = await api.delete(`/wishlist/${itemId}`);
        setWishlistItems(data.items || []);
        return;
      } catch {
        // fallback
      }
    }
    setWishlistItems((prev) => prev.filter((i) => i.id !== itemId));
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

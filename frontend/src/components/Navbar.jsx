import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, User, Search, Menu, X, Shield } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const navLinks = [
  { label: 'Shop All', to: '/shop' },
  { label: 'Men', to: '/men' },
  { label: 'Women', to: '/women' },
  { label: 'Kids', to: '/kids' },
  { label: 'New Arrivals', to: '/new-arrivals' },
  { label: 'Best Sellers', to: '/best-sellers' },
];

export default function Navbar() {
  const { user, isAdmin } = useAuth();
  const { cartCount, wishlistItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#F8F5F0]/95 backdrop-blur border-b border-[#E6DEC8]">
      <div className="bg-[#0E0E0E] text-[#F8F5F0] text-[11px] tracking-[0.2em] uppercase text-center py-2 px-4">
        Complimentary Express Shipping on Orders Above ₹999 • Use Code <span className="font-semibold underline">PR10</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 -ml-2 text-[#0E0E0E]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link to="/">
            <Logo dark />
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-xs uppercase tracking-[0.18em] text-[#0E0E0E]/80 hover:text-[#0E0E0E] transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-1.5 text-[#0E0E0E] hover:opacity-70 transition-opacity"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          {isAdmin && (
            <Link
              to="/admin"
              title="Admin Dashboard"
              className="hidden sm:inline-flex items-center gap-1 text-xs uppercase tracking-wider px-2.5 py-1 bg-[#0E0E0E] text-[#F8F5F0]"
            >
              <Shield className="w-3.5 h-3.5" /> Admin
            </Link>
          )}

          <Link to="/wishlist" className="relative p-1.5 text-[#0E0E0E] hover:opacity-70 transition-opacity" aria-label="Wishlist">
            <Heart className="w-5 h-5" />
            {wishlistItems.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#0E0E0E] text-[#F8F5F0] text-[10px] flex items-center justify-center">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          <Link to="/cart" className="relative p-1.5 text-[#0E0E0E] hover:opacity-70 transition-opacity" aria-label="Cart">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#0E0E0E] text-[#F8F5F0] text-[10px] flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Link>

          <Link to={user ? '/account' : '/login'} className="p-1.5 text-[#0E0E0E] hover:opacity-70 transition-opacity" aria-label="Account">
            <User className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#E6DEC8] bg-white px-4 py-3">
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search shirts, kurtis, hoodies, denim..."
              className="flex-1 border border-[#E6DEC8] px-4 py-2 text-sm focus:outline-none focus:border-[#0E0E0E]"
              autoFocus
            />
            <button type="submit" className="bg-[#0E0E0E] text-[#F8F5F0] px-6 py-2 text-xs uppercase tracking-widest">
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E6DEC8] bg-[#F8F5F0] px-6 py-4 space-y-3">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setMobileOpen(false)}
              className="block text-sm uppercase tracking-[0.18em] py-1.5 border-b border-[#E6DEC8]/50"
            >
              {l.label}
            </Link>
          ))}
          {isAdmin && (
            <Link to="/admin" onClick={() => setMobileOpen(false)} className="block text-sm font-medium uppercase tracking-wider py-1.5">
              Admin Dashboard
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import Logo from './Logo';
import api from '../services/api';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    try {
      await api.post('/newsletter', { email });
      setStatus('Thank you for joining the PR GARMENTS Atelier.');
      setEmail('');
    } catch {
      setStatus('Please enter a valid email address.');
    }
  };

  return (
    <footer className="bg-[#0E0E0E] text-[#F8F5F0] pt-16 pb-8 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
        <div>
          <Logo dark={false} />
          <p className="mt-4 text-sm text-neutral-400 leading-relaxed">
            Crafted for modern wardrobes. PR GARMENTS blends timeless minimalist silhouettes with breathable, ethically sourced fabrics.
          </p>
          <div className="mt-4 text-xs text-neutral-400 space-y-1">
            <p className="text-[#E6DEC8] font-medium">Owner: R. Surendar</p>
            <p className="capitalize">No.86, Sri Sakthi Nagar, Vadakuthu, Gandhi Nagar (Po), Neyveli, Cuddalore - 607801.</p>
            <p>Phone / Orders: 9791305883 • 9025611804</p>
          </div>
          <a
            href="https://wa.me/919791305883?text=Hello%20PR%20GARMENTS%2C%20I%20would%20like%20to%20place%20an%20order."
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 mt-5 text-xs uppercase tracking-widest border border-white/25 px-4 py-2 hover:bg-white hover:text-[#0E0E0E] transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp Order (9791305883)
          </a>
        </div>

        <div>
          <h4 className="font-serif text-base mb-4 tracking-wide">Collections</h4>
          <ul className="space-y-2.5 text-sm text-neutral-400">
            <li><Link to="/shop" className="hover:text-white transition-colors">Shop All</Link></li>
            <li><Link to="/men" className="hover:text-white transition-colors">Men Collection</Link></li>
            <li><Link to="/women" className="hover:text-white transition-colors">Women Collection</Link></li>
            <li><Link to="/kids" className="hover:text-white transition-colors">Kids Collection</Link></li>
            <li><Link to="/new-arrivals" className="hover:text-white transition-colors">New Arrivals</Link></li>
            <li><Link to="/best-sellers" className="hover:text-white transition-colors">Best Sellers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-base mb-4 tracking-wide">Client Care</h4>
          <ul className="space-y-2.5 text-sm text-neutral-400">
            <li><Link to="/track-order" className="hover:text-white transition-colors">Order Tracking</Link></li>
            <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
            <li><Link to="/return-policy" className="hover:text-white transition-colors">Return & Refund Policy</Link></li>
            <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-base mb-4 tracking-wide">Newsletter</h4>
          <p className="text-sm text-neutral-400 mb-4">
            Receive private access to seasonal lookbooks and limited releases.
          </p>
          <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="bg-white/5 border border-white/20 px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white"
              required
            />
            <button
              type="submit"
              className="bg-[#F8F5F0] text-[#0E0E0E] py-2.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-[#E6DEC8] transition-colors"
            >
              Subscribe
            </button>
          </form>
          {status && <p className="text-xs text-[#E6DEC8] mt-2">{status}</p>}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-2">
        <p>© {new Date().getFullYear()} PR GARMENTS. All rights reserved.</p>
        <p>Crafted with precision • Luxury Apparel</p>
      </div>
    </footer>
  );
}

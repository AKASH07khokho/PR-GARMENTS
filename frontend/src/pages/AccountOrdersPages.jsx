import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export function MyAccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(user);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    api.get('/auth/me').then(({ data }) => setProfile(data.user));
  }, [user]);

  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between border-b border-[#E6DEC8] pb-6 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Client Profile</p>
          <h1 className="font-serif text-3xl mt-1">Welcome, {profile.name}</h1>
        </div>
        <button
          onClick={() => { logout(); navigate('/'); }}
          className="border border-[#0E0E0E] px-5 py-2 text-xs uppercase tracking-widest hover:bg-[#0E0E0E] hover:text-white transition-colors"
        >
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E6DEC8] p-6">
          <h2 className="font-serif text-xl mb-4">Account Details</h2>
          <p className="text-sm mb-2"><span className="text-neutral-500">Name:</span> {profile.name}</p>
          <p className="text-sm mb-2"><span className="text-neutral-500">Email:</span> {profile.email}</p>
          <p className="text-sm"><span className="text-neutral-500">Phone:</span> {profile.phone || 'Not provided'}</p>
        </div>

        <div className="bg-white border border-[#E6DEC8] p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-serif text-xl mb-2">Orders & Tracking</h2>
            <p className="text-sm text-neutral-600 mb-4">View your order history, download invoices, or request returns.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/orders" className="bg-[#0E0E0E] text-white px-5 py-2.5 text-xs uppercase tracking-widest">My Orders</Link>
            <Link to="/track-order" className="border border-[#0E0E0E] px-5 py-2.5 text-xs uppercase tracking-widest">Track Order</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    api.get('/orders').then(({ data }) => setOrders(data.orders || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const cancelOrder = async (id) => {
    await api.put(`/orders/${id}/cancel`);
    loadOrders();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl mb-8">My Orders</h1>
      {loading ? (
        <p className="text-sm text-neutral-500">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#E6DEC8] p-12 text-center">
          <p className="font-serif text-2xl mb-2">No orders yet</p>
          <Link to="/shop" className="inline-block mt-4 bg-[#0E0E0E] text-white px-6 py-3 text-xs uppercase tracking-widest">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="bg-white border border-[#E6DEC8] p-6">
              <div className="flex flex-wrap justify-between items-center gap-4 border-b border-[#E6DEC8] pb-4 mb-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-neutral-500">Order #{o.order_number}</p>
                  <p className="text-sm font-medium mt-1">Total: ₹{o.total_amount} • {o.payment_method} ({o.payment_status})</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 bg-[#E6DEC8]/60 text-xs uppercase tracking-wider">{o.order_status}</span>
                  {['Pending', 'Confirmed'].includes(o.order_status) && (
                    <button onClick={() => cancelOrder(o.id)} className="text-xs text-red-600 underline">Cancel</button>
                  )}
                </div>
              </div>
              <div className="space-y-1 text-sm text-neutral-700">
                {o.items?.map((i) => (
                  <p key={i.id}>{i.product_name} ({i.size}, {i.color}) × {i.quantity} — ₹{i.total_price}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderTrackingPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    try {
      const { data } = await api.get(`/orders/track/${orderNumber.trim()}`);
      setOrder(data.order);
    } catch {
      setError('Order not found. Please check your order number (e.g. PRG-XXXXXXXX).');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <h1 className="font-serif text-3xl mb-2 text-center">Track Your Order</h1>
      <p className="text-sm text-neutral-500 text-center mb-8">Enter your PR GARMENTS order number to view live status.</p>
      <form onSubmit={handleTrack} className="flex gap-2 mb-8">
        <input
          type="text"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order Number (e.g. PRG-1234ABCD)"
          className="flex-1 bg-white border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none"
          required
        />
        <button type="submit" className="bg-[#0E0E0E] text-white px-6 py-3 text-xs uppercase tracking-widest">Track</button>
      </form>
      {error && <p className="text-sm text-red-600 text-center">{error}</p>}
      {order && (
        <div className="bg-white border border-[#E6DEC8] p-6 space-y-3">
          <div className="flex justify-between text-sm"><span className="text-neutral-500">Order Number</span><span className="font-semibold">{order.order_number}</span></div>
          <div className="flex justify-between text-sm"><span className="text-neutral-500">Current Status</span><span className="font-semibold">{order.order_status}</span></div>
          <div className="flex justify-between text-sm"><span className="text-neutral-500">Payment</span><span>{order.payment_method} ({order.payment_status})</span></div>
          <div className="flex justify-between text-sm"><span className="text-neutral-500">Total</span><span>₹{order.total_amount}</span></div>
        </div>
      )}
    </div>
  );
}

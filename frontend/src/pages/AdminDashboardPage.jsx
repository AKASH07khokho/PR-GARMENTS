import { useEffect, useState } from 'react';
import { Package, ShoppingCart, Users, IndianRupee, Plus, Trash2, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import { supabase } from '../services/supabase';
import { FALLBACK_PRODUCTS } from '../data/fallbackProducts';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [prUsers, setPrUsers] = useState([]);
  const [tab, setTab] = useState('overview');
  const [newProd, setNewProd] = useState({ name: '', price: '', discount_price: '', category_id: '1', stock_quantity: '25', description: '', images: '' });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      const [d, p, o, u] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/products?per_page=50'),
        api.get('/admin/orders'),
        api.get('/admin/pr-garments'),
      ]);
      setStats(d.data);
      setProducts(p.data.products || []);
      setOrders(o.data.orders || []);
      setPrUsers(u.data.pr_garments || []);
    } catch {
      let supaOrders = [];
      let supaUsers = [];
      if (supabase) {
        const [oRes, uRes] = await Promise.all([
          supabase.from('orders').select('*').order('created_at', { ascending: false }),
          supabase.from('pr_garments').select('*').order('created_at', { ascending: false }),
        ]);
        supaOrders = oRes.data || [];
        supaUsers = uRes.data || [];
      }
      const totalSales = supaOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
      setStats({
        total_sales: totalSales,
        total_orders: supaOrders.length,
        total_customers: supaUsers.length,
        total_products: FALLBACK_PRODUCTS.length,
        monthly_sales: totalSales > 0 ? [{ month: 'Dec', revenue: totalSales }] : [],
        low_stock_products: [],
      });
      setProducts(FALLBACK_PRODUCTS);
      setOrders(supaOrders);
      setPrUsers(supaUsers);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    await api.post('/products', {
      ...newProd,
      price: Number(newProd.price),
      discount_price: newProd.discount_price ? Number(newProd.discount_price) : null,
      category_id: Number(newProd.category_id),
      stock_quantity: Number(newProd.stock_quantity),
      images: newProd.images ? [newProd.images] : ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'],
    });
    setNewProd({ name: '', price: '', discount_price: '', category_id: '1', stock_quantity: '25', description: '', images: '' });
    loadAll();
  };

  const handleDeleteProduct = async (id) => {
    await api.delete(`/products/${id}`);
    loadAll();
  };

  const handleOrderStatus = async (orderId, order_status) => {
    await api.put(`/admin/orders/${orderId}/status`, { order_status });
    loadAll();
  };

  if (!stats) return <div className="p-12 text-center text-sm uppercase tracking-widest">Loading Admin Atelier...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DEC8] pb-6 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Administration</p>
          <h1 className="font-serif text-3xl mt-1">PR GARMENTS Dashboard</h1>
        </div>
        <div className="flex gap-2">
          {['overview', 'products', 'orders', 'users'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-xs uppercase tracking-widest border ${
                tab === t ? 'bg-[#0E0E0E] text-white border-[#0E0E0E]' : 'bg-white border-[#E6DEC8]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#E6DEC8] p-6">
              <IndianRupee className="w-5 h-5 text-neutral-500 mb-3" />
              <p className="text-xs uppercase tracking-widest text-neutral-500">Total Sales</p>
              <p className="font-serif text-2xl mt-1">₹{stats.total_sales}</p>
            </div>
            <div className="bg-white border border-[#E6DEC8] p-6">
              <ShoppingCart className="w-5 h-5 text-neutral-500 mb-3" />
              <p className="text-xs uppercase tracking-widest text-neutral-500">Total Orders</p>
              <p className="font-serif text-2xl mt-1">{stats.total_orders}</p>
            </div>
            <div className="bg-white border border-[#E6DEC8] p-6">
              <Users className="w-5 h-5 text-neutral-500 mb-3" />
              <p className="text-xs uppercase tracking-widest text-neutral-500">Total Customers</p>
              <p className="font-serif text-2xl mt-1">{stats.total_customers}</p>
            </div>
            <div className="bg-white border border-[#E6DEC8] p-6">
              <Package className="w-5 h-5 text-neutral-500 mb-3" />
              <p className="text-xs uppercase tracking-widest text-neutral-500">Total Products</p>
              <p className="font-serif text-2xl mt-1">{stats.total_products}</p>
            </div>
          </div>

          {/* Charts: Monthly Revenue & Product Analytics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-black text-white border border-black p-6">
              <h2 className="font-serif text-xl mb-6">Monthly Revenue Analytics</h2>
              <div className="flex items-end gap-4 h-48 pt-6 border-b border-white/20 pb-2">
                {stats.monthly_sales.map((m) => {
                  const pct = Math.max(15, Math.min(100, Math.round((m.revenue / 100000) * 100)));
                  return (
                    <div key={m.month} className="flex-1 h-full flex flex-col justify-end items-center gap-2">
                      <span className="text-[10px] text-neutral-300">₹{(m.revenue / 1000).toFixed(0)}k</span>
                      <div
                        className="w-full bg-white transition-all duration-500"
                        style={{ height: `${pct}%` }}
                        title={`₹${m.revenue}`}
                      />
                      <span className="text-xs uppercase tracking-wider text-neutral-400">{m.month}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white text-black border-2 border-black p-6">
              <h2 className="font-serif text-xl mb-6">Product Category Analytics</h2>
              <div className="space-y-5">
                {[
                  { label: 'Men Collection', count: products.filter((p) => p.category_slug === 'men').length },
                  { label: 'Women Collection', count: products.filter((p) => p.category_slug === 'women').length },
                  { label: 'Kids Collection', count: products.filter((p) => p.category_slug === 'kids').length },
                ].map((cat) => {
                  const total = Math.max(1, products.length);
                  const pct = Math.round((cat.count / total) * 100);
                  return (
                    <div key={cat.label}>
                      <div className="flex justify-between text-xs uppercase tracking-wider font-medium mb-1.5">
                        <span>{cat.label}</span>
                        <span>{cat.count} items ({pct}%)</span>
                      </div>
                      <div className="w-full h-3 bg-neutral-200">
                        <div className="h-full bg-black transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {stats.low_stock_products?.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 p-6">
              <h3 className="font-serif text-lg flex items-center gap-2 text-amber-900 mb-3">
                <AlertTriangle className="w-5 h-5" /> Low Stock Alerts
              </h3>
              <div className="space-y-1 text-sm text-amber-800">
                {stats.low_stock_products.map((p) => (
                  <p key={p.id}>{p.name} ({p.sku}) — Only {p.stock_quantity} left</p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleAddProduct} className="bg-white border border-[#E6DEC8] p-6 space-y-3 h-fit">
            <h2 className="font-serif text-xl mb-2 flex items-center gap-2"><Plus className="w-4 h-4" /> Add Product</h2>
            <input value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} placeholder="Product Name" className="w-full border border-[#E6DEC8] px-3 py-2 text-sm" required />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={newProd.price} onChange={(e) => setNewProd({ ...newProd, price: e.target.value })} placeholder="Price (₹)" className="border border-[#E6DEC8] px-3 py-2 text-sm" required />
              <input type="number" value={newProd.discount_price} onChange={(e) => setNewProd({ ...newProd, discount_price: e.target.value })} placeholder="Discount Price" className="border border-[#E6DEC8] px-3 py-2 text-sm" />
            </div>
            <select value={newProd.category_id} onChange={(e) => setNewProd({ ...newProd, category_id: e.target.value })} className="w-full border border-[#E6DEC8] px-3 py-2 text-sm">
              <option value="1">Men</option>
              <option value="2">Women</option>
              <option value="3">Kids</option>
            </select>
            <input type="number" value={newProd.stock_quantity} onChange={(e) => setNewProd({ ...newProd, stock_quantity: e.target.value })} placeholder="Stock Quantity" className="w-full border border-[#E6DEC8] px-3 py-2 text-sm" />
            <input value={newProd.images} onChange={(e) => setNewProd({ ...newProd, images: e.target.value })} placeholder="Image URL" className="w-full border border-[#E6DEC8] px-3 py-2 text-sm" />
            <textarea value={newProd.description} onChange={(e) => setNewProd({ ...newProd, description: e.target.value })} placeholder="Description" rows={3} className="w-full border border-[#E6DEC8] px-3 py-2 text-sm" />
            <button type="submit" className="w-full bg-[#0E0E0E] text-white py-2.5 text-xs uppercase tracking-widest">Create Product</button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {products.map((p) => (
              <div key={p.id} className="bg-white border border-[#E6DEC8] p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src={p.images?.[0]?.image_url} alt="" className="w-12 h-14 object-cover bg-[#F8F5F0]" />
                  <div>
                    <p className="font-serif text-base">{p.name}</p>
                    <p className="text-xs text-neutral-500">₹{p.discount_price || p.price} • Stock: {p.stock_quantity} • {p.sku}</p>
                  </div>
                </div>
                <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-neutral-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="bg-white border border-[#E6DEC8] p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-neutral-500">#{o.order_number} • {o.customer_name}</p>
                <p className="text-sm font-medium mt-1">₹{o.total_amount} • {o.payment_method} ({o.payment_status})</p>
              </div>
              <select
                value={o.order_status}
                onChange={(e) => handleOrderStatus(o.id, e.target.value)}
                className="border border-[#E6DEC8] px-3 py-2 text-xs uppercase tracking-wider"
              >
                {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Returned'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white border border-[#E6DEC8] overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F8F5F0] border-b border-[#E6DEC8] text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone Number</th>
                <th className="p-4">Verified</th>
              </tr>
            </thead>
            <tbody>
              {prUsers.map((u) => (
                <tr key={u.id} className="border-b border-[#E6DEC8]/60">
                  <td className="p-4 font-medium">{u.name}</td>
                  <td className="p-4">{u.email}</td>
                  <td className="p-4">{u.number}</td>
                  <td className="p-4">{u.verified ? '✅ Verified' : 'Pending'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await login(email, password);
    if (res.ok) {
      navigate(res.user.role === 'admin' ? '/admin' : '/account');
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-[#E6DEC8] p-8">
        <h1 className="font-serif text-3xl mb-2">Sign In</h1>
        <p className="text-xs text-neutral-500 mb-6">Welcome back to PR GARMENTS</p>
        {error && <p className="bg-red-50 text-red-700 text-xs p-3 mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none focus:border-[#0E0E0E]"
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none focus:border-[#0E0E0E]"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0E0E0E] text-[#F8F5F0] py-3.5 text-xs uppercase tracking-[0.2em]"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="mt-5 flex justify-between text-xs text-neutral-600">
          <Link to="/forgot-password" className="hover:underline">Forgot password?</Link>
          <Link to="/register" className="hover:underline font-medium text-[#0E0E0E]">Create Account</Link>
        </div>
        <div className="mt-6 pt-4 border-t border-[#E6DEC8] text-[11px] text-neutral-500 space-y-1">
          <p>Demo Customer: customer@prgarments.com / Customer@123</p>
          <p>Demo Admin: admin@prgarments.com / Admin@123</p>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await register(form);
    if (res.ok) navigate('/account');
    else setError(res.error);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-[#E6DEC8] p-8">
        <h1 className="font-serif text-3xl mb-2">Create Account</h1>
        <p className="text-xs text-neutral-500 mb-6">Join the PR GARMENTS Atelier</p>
        {error && <p className="bg-red-50 text-red-700 text-xs p-3 mb-4">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full Name"
            className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none"
            required
          />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email Address"
            className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none"
            required
          />
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone Number"
            className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none"
          />
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Password (min 6 characters)"
            className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none"
            required
          />
          <button type="submit" disabled={loading} className="w-full bg-[#0E0E0E] text-[#F8F5F0] py-3.5 text-xs uppercase tracking-[0.2em]">
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p className="mt-5 text-xs text-center text-neutral-600">
          Already have an account? <Link to="/login" className="underline text-[#0E0E0E]">Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/auth/forgot-password', { email });
    setMsg(data.message);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-[#E6DEC8] p-8">
        <h1 className="font-serif text-3xl mb-2">Reset Password</h1>
        <p className="text-xs text-neutral-500 mb-6">Enter your email to receive reset instructions.</p>
        {msg && <p className="bg-emerald-50 text-emerald-800 text-xs p-3 mb-4">{msg}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none"
            required
          />
          <button type="submit" className="w-full bg-[#0E0E0E] text-[#F8F5F0] py-3.5 text-xs uppercase tracking-[0.2em]">
            Send Reset Link
          </button>
        </form>
      </div>
    </div>
  );
}

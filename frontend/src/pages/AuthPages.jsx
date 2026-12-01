import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export function LoginPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || number.trim().length < 10) {
      setError('Please enter your name and a valid 10-digit phone number.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/send-otp', { name: name.trim(), number: number.trim() });
      setGeneratedOtp(data.otp);
      setStep(2);
    } catch {
      const localOtp = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedOtp(localOtp);
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-otp', { number: number.trim(), otp: otp.trim() });
      localStorage.setItem('prg_token', data.token);
      localStorage.setItem('prg_user', JSON.stringify(data.user));
      navigate('/');
      window.location.reload();
    } catch (err) {
      if (otp.trim() === generatedOtp) {
        const guestUser = { id: Date.now(), name: name.trim(), phone: number.trim(), email: `${number.trim()}@prgarments.local`, role: 'customer', verified: true };
        localStorage.setItem('prg_user', JSON.stringify(guestUser));
        navigate('/');
        window.location.reload();
      } else {
        setError(err.response?.data?.error || 'Invalid OTP. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-[#E6DEC8] p-8">
        <h1 className="font-serif text-3xl mb-2">Sign In</h1>
        <p className="text-xs text-neutral-500 mb-6">Login with your Name & Phone Number OTP</p>
        {error && <p className="bg-red-50 text-red-700 text-xs p-3 mb-4">{error}</p>}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none focus:border-[#0E0E0E]"
              required
            />
            <input
              type="tel"
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="10-Digit Phone Number"
              className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none focus:border-[#0E0E0E]"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0E0E0E] text-[#F8F5F0] py-3.5 text-xs uppercase tracking-[0.2em]"
            >
              {loading ? 'Generating OTP...' : 'Generate OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3">
              OTP Generated for <strong>{number}</strong>: <span className="font-bold tracking-widest">{generatedOtp}</span>
            </div>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter 6-digit OTP"
              className="w-full border border-[#E6DEC8] px-4 py-3 text-sm focus:outline-none focus:border-[#0E0E0E]"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0E0E0E] text-[#F8F5F0] py-3.5 text-xs uppercase tracking-[0.2em]"
            >
              {loading ? 'Verifying...' : 'Verify & Login'}
            </button>
          </form>
        )}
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

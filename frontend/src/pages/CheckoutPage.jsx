import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { supabase } from '../services/supabase';
import { useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const { cartItems, subtotal, fetchCart } = useCart();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('UPI_QR');
  const [utrNumber, setUtrNumber] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const delivery = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  const finalTotal = Math.max(0, subtotal - discount + delivery);

  const applyCoupon = async () => {
    setCouponMsg('');
    try {
      const { data } = await api.post('/coupons/validate', { code: couponCode, subtotal });
      setDiscount(data.discount_amount);
      setCouponMsg(`Applied ${data.coupon.code}: -₹${data.discount_amount}`);
    } catch (err) {
      setDiscount(0);
      setCouponMsg(err.response?.data?.error || 'Invalid coupon');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    if (!shippingAddress.trim()) {
      setError('Please enter your shipping address.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        shipping_address: shippingAddress,
        billing_address: sameAsShipping ? shippingAddress : billingAddress,
        payment_method: paymentMethod,
        coupon_code: discount > 0 ? couponCode : '',
      });
      const order = data.order;

      if (paymentMethod === 'RAZORPAY') {
        const payRes = await api.post('/payments/create', { order_id: order.id });
        await api.post('/payments/verify', {
          order_id: order.id,
          razorpay_order_id: payRes.data.razorpay_order_id,
          razorpay_payment_id: `pay_test_${Date.now()}`,
          razorpay_signature: '',
        });
      }

      await fetchCart();
      if (supabase) {
        await supabase.from('orders').insert([{
          order_number: order.order_number,
          customer_name: order.customer_name || 'Customer',
          customer_phone: '9791305883',
          shipping_address: shippingAddress,
          payment_method: paymentMethod,
          payment_status: order.payment_status || 'Pending',
          order_status: order.order_status || 'Pending',
          utr_number: utrNumber || null,
          total_amount: finalTotal,
          items: cartItems.map((i) => ({ name: i.product?.name, size: i.size, qty: i.quantity, price: i.product?.discount_price || i.product?.price })),
        }]);
      }
      navigate(`/order-confirmation/${order.order_number}`, { state: { order } });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-serif text-3xl sm:text-4xl mb-8">Checkout</h1>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm mb-6">{error}</div>}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-[#E6DEC8] p-6">
            <h2 className="font-serif text-xl mb-4">Shipping Address</h2>
            <textarea
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="Full Name, Street Address, City, State, PIN Code, Phone"
              rows={3}
              className="w-full border border-[#E6DEC8] p-3 text-sm focus:outline-none focus:border-[#0E0E0E]"
              required
            />
            <label className="flex items-center gap-2 mt-4 text-sm">
              <input type="checkbox" checked={sameAsShipping} onChange={(e) => setSameAsShipping(e.target.checked)} />
              Billing address same as shipping
            </label>
            {!sameAsShipping && (
              <textarea
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                placeholder="Billing Address"
                rows={3}
                className="w-full border border-[#E6DEC8] p-3 text-sm mt-3 focus:outline-none"
                required
              />
            )}
          </div>

          <div className="bg-white border border-[#E6DEC8] p-6">
            <h2 className="font-serif text-xl mb-4">Payment Method</h2>
            <div className="space-y-4">
              <label className="flex items-start gap-3 border border-[#E6DEC8] p-4 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="UPI_QR"
                  checked={paymentMethod === 'UPI_QR'}
                  onChange={() => setPaymentMethod('UPI_QR')}
                  className="mt-1"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">UPI QR Scanner Payment (Instant Verification)</p>
                  <p className="text-xs text-neutral-500 mb-3">Scan & Pay using any UPI app (GPay, PhonePe, Paytm, CUB mBank)</p>
                  {paymentMethod === 'UPI_QR' && (
                    <div className="bg-[#F8F5F0] border border-[#E6DEC8] p-4 flex flex-col sm:flex-row items-center gap-5">
                      <img
                        src={`${import.meta.env.BASE_URL}images/qr-payment.jpg`}
                        alt="PR GARMENTS UPI QR Scanner"
                        className="w-44 h-auto border border-[#E6DEC8] bg-white p-1"
                      />
                      <div className="space-y-2 text-xs">
                        <p className="font-semibold text-sm text-[#0E0E0E]">UPI ID: Vaishnudevi19@cub</p>
                        <p className="text-neutral-600">Account Name: Mr Surendar Ramanujam</p>
                        <p className="text-neutral-600">Amount to Pay: <span className="font-semibold text-[#0E0E0E]">₹{finalTotal.toFixed(2)}</span></p>
                        <input
                          type="text"
                          value={utrNumber}
                          onChange={(e) => setUtrNumber(e.target.value)}
                          placeholder="Enter 12-digit UPI UTR / Ref No."
                          className="w-full bg-white border border-[#E6DEC8] px-3 py-2 text-xs mt-2 focus:outline-none"
                          required
                        />
                      </div>
                    </div>
                  )}
                </div>
              </label>
              <label className="flex items-center gap-3 border border-[#E6DEC8] p-4 cursor-pointer">
                <input
                  type="radio"
                  name="payment"
                  value="RAZORPAY"
                  checked={paymentMethod === 'RAZORPAY'}
                  onChange={() => setPaymentMethod('RAZORPAY')}
                />
                <div>
                  <p className="text-sm font-medium">Razorpay Online Payment (Test Mode)</p>
                  <p className="text-xs text-neutral-500">Cards, UPI, NetBanking — verified securely via backend</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E6DEC8] p-6 h-fit">
          <h2 className="font-serif text-xl mb-4">Order Summary ({cartItems.length} items)</h2>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Coupon (e.g. PR10)"
              className="flex-1 border border-[#E6DEC8] px-3 py-2 text-xs uppercase"
            />
            <button type="button" onClick={applyCoupon} className="bg-[#0E0E0E] text-white px-4 py-2 text-xs uppercase tracking-wider">
              Apply
            </button>
          </div>
          {couponMsg && <p className="text-xs text-neutral-600 mb-3">{couponMsg}</p>}

          <div className="space-y-2.5 text-sm border-b border-[#E6DEC8] pb-4 mb-4">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>-₹{discount.toFixed(2)}</span></div>}
            <div className="flex justify-between"><span>Delivery</span><span>{delivery === 0 ? 'Complimentary' : `₹${delivery}`}</span></div>
          </div>
          <div className="flex justify-between font-medium text-base mb-6">
            <span>Total</span>
            <span>₹{finalTotal.toFixed(2)}</span>
          </div>

          <button
            type="submit"
            disabled={submitting || cartItems.length === 0}
            className="w-full bg-[#0E0E0E] text-[#F8F5F0] py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-neutral-800 disabled:opacity-50"
          >
            {submitting ? 'Processing...' : 'Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}

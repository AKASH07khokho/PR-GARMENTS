import { Link, useParams, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const { state } = useLocation();
  const order = state?.order;

  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-700 mb-4" />
      <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">Thank You</p>
      <h1 className="font-serif text-3xl sm:text-4xl mt-1 mb-3">Order Confirmed</h1>
      <p className="text-sm text-neutral-600 mb-6">
        Your order <span className="font-semibold text-[#0E0E0E]">{orderNumber}</span> has been received and is being prepared by our atelier.
      </p>
      {order && (
        <div className="bg-white border border-[#E6DEC8] p-6 text-left text-sm space-y-2 mb-8">
          <div className="flex justify-between"><span className="text-neutral-500">Status</span><span className="font-medium">{order.order_status}</span></div>
          <div className="flex justify-between"><span className="text-neutral-500">Payment</span><span className="font-medium">{order.payment_method} ({order.payment_status})</span></div>
          <div className="flex justify-between"><span className="text-neutral-500">Total Amount</span><span className="font-medium">₹{order.total_amount}</span></div>
        </div>
      )}
      <div className="flex justify-center gap-4">
        <Link to="/orders" className="bg-[#0E0E0E] text-white px-6 py-3 text-xs uppercase tracking-widest">View My Orders</Link>
        <Link to="/shop" className="border border-[#0E0E0E] px-6 py-3 text-xs uppercase tracking-widest">Continue Shopping</Link>
      </div>
    </div>
  );
}

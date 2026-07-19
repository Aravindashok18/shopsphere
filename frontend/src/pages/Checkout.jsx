import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const { user } = useAuth();
  const { cart, total, refreshCart } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState({ line1: '', city: '', state: '', postalCode: '', country: '' });
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  function updateField(field, value) {
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError('');
    setProcessing(true);

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setError('Could not load payment gateway. Check your connection.');
        setProcessing(false);
        return;
      }

      const { data } = await client.post('/orders', { shippingAddress: address });
      const { order, razorpayOrder, razorpayKeyId } = data;

      const options = {
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'ShopSphere',
        description: `Order ${order._id}`,
        order_id: razorpayOrder.id,
        prefill: { name: user.name, email: user.email },
        handler: async (response) => {
          await client.post('/orders/verify-payment', {
            orderId: order._id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          });
          await refreshCart();
          navigate(`/orders/${order._id}`);
        },
        modal: {
          ondismiss: () => setProcessing(false)
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order');
      setProcessing(false);
    }
  }

  return (
    <div className="page">
      <h1>Checkout</h1>
      <form onSubmit={handlePlaceOrder} className="form">
        <input placeholder="Address line" value={address.line1} onChange={(e) => updateField('line1', e.target.value)} required />
        <input placeholder="City" value={address.city} onChange={(e) => updateField('city', e.target.value)} required />
        <input placeholder="State" value={address.state} onChange={(e) => updateField('state', e.target.value)} required />
        <input placeholder="Postal code" value={address.postalCode} onChange={(e) => updateField('postalCode', e.target.value)} required />
        <input placeholder="Country" value={address.country} onChange={(e) => updateField('country', e.target.value)} required />

        <p><strong>Total: ₹{total.toFixed(2)}</strong> ({cart.items.length} item(s))</p>
        {error && <p className="page-status error">{error}</p>}
        <button type="submit" disabled={processing}>
          {processing ? 'Processing...' : 'Pay with Razorpay'}
        </button>
      </form>
    </div>
  );
}

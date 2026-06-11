import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Checkout() {
  const { cart, subtotal } = useCart();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const shipping = subtotal >= 50 ? 0 : 5.99;
  const total = subtotal + shipping;

  const handleCheckout = async () => {
    if (!email || !name) {
      setError('Please fill in your email and name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setProcessing(true);
    setError('');

    try {
      // Try to create Stripe Checkout Session via the backend
      const res = await fetch(`${API_URL}/api/checkout/create-session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            images: item.images || [],
            tagline: item.tagline || '',
          })),
          successUrl: `${window.location.origin}/order-confirmation/{CHECKOUT_SESSION_ID}`,
          cancelUrl: `${window.location.origin}/cart`,
        }),
      });

      const data = await res.json();

      if (data.url) {
        // Save checkout info for the confirmation page
        sessionStorage.setItem('checkoutInfo', JSON.stringify({
          email,
          name,
          items: cart,
          subtotal,
          total,
        }));

        // Redirect to Stripe Checkout
        window.location.href = data.url;
        return;
      }

      throw new Error(data.error || 'Failed to create checkout session');
    } catch (err) {
      console.warn('Stripe Checkout unavailable, using demo mode:', err.message);

      // Fallback: demo mode with simulated payment
      await new Promise(resolve => setTimeout(resolve, 1000));

      const orderNumber = 'HH-' + Date.now().toString(36).toUpperCase();

      sessionStorage.setItem('lastOrder', JSON.stringify({
        orderNumber,
        items: [...cart],
        subtotal,
        total,
        email,
        name,
      }));

      // Navigate to order confirmation (full page reload to clear state)
      window.location.href = `/order-confirmation/${orderNumber}`;
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-display text-3xl text-earth-900 mb-3">Nothing to Checkout</h1>
        <p className="text-earth-500 mb-6">Your cart is empty. Add some products first!</p>
        <Link to="/products" className="btn-primary inline-block">Shop Now</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <h1 className="section-heading mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Customer Info */}
        <div className="lg:col-span-3 space-y-6">
          <div className="card p-6">
            <h2 className="font-display font-semibold text-lg text-earth-900 mb-4">Contact & Shipping</h2>
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field col-span-2"
                required
              />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field col-span-2"
                required
              />
            </div>
            <p className="text-sm text-earth-400 mt-3">
              You'll enter your shipping address on Stripe's secure checkout page.
            </p>
          </div>

          <div className="card p-6">
            <h2 className="font-display font-semibold text-lg text-earth-900 mb-4">Payment</h2>
            <p className="text-sm text-earth-500 mb-4">
              You'll be redirected to Stripe's secure checkout to complete your payment
              using a credit card, debit card, or digital wallet.
            </p>
            <div className="flex items-center gap-4 text-sm text-earth-400">
              <svg className="w-8 h-8" viewBox="0 0 48 48" fill="none">
                <rect width="48" height="48" rx="8" fill="#E2E8F0"/>
                <text x="24" y="30" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="bold">VISA</text>
              </svg>
              <svg className="w-8 h-8" viewBox="0 0 48 48" fill="none">
                <rect width="48" height="48" rx="8" fill="#E2E8F0"/>
                <text x="24" y="30" textAnchor="middle" fill="#64748B" fontSize="8" fontWeight="bold">MC</text>
              </svg>
              <span className="text-xs">+ more</span>
              <span className="ml-auto flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
                Secure checkout
              </span>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-4">
              {error}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={processing}
            className="btn-primary w-full text-base py-4"
          >
            {processing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Redirecting to checkout...
              </span>
            ) : (
              `Pay $${total.toFixed(2)}`
            )}
          </button>

          <p className="text-xs text-earth-400 text-center">
            By completing this purchase, you agree to our Terms of Service and Privacy Policy.
            Your payment details are processed securely by Stripe.
          </p>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-2">
          <div className="card p-6 sticky top-24">
            <h2 className="font-display font-semibold text-lg text-earth-900 mb-4">Order Summary</h2>
            <div className="space-y-3">
              {cart.map(item => (
                <div key={item.id} className="flex items-center gap-3 py-2 border-b border-earth-50 last:border-0">
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-earth-50 shrink-0">
                    <img src={item.images?.[0]} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-earth-900 truncate">{item.name}</p>
                    <p className="text-xs text-earth-400">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-medium text-earth-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-earth-100 space-y-2 text-sm">
              <div className="flex justify-between text-earth-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-earth-600">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-brand-600 font-medium">Free</span> : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between font-semibold text-earth-900 text-base pt-2 border-t border-earth-100">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
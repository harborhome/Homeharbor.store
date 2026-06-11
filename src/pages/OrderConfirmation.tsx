import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  images?: string[];
}

interface OrderInfo {
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  email: string;
  name: string;
}

export default function OrderConfirmation() {
  const { orderNumber } = useParams();
  const [order, setOrder] = useState<OrderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [apiOrder, setApiOrder] = useState<any>(null);

  useEffect(() => {
    const loadOrder = async () => {
      // First try from sessionStorage (demo flow)
      const saved = sessionStorage.getItem('lastOrder');
      const checkoutInfo = sessionStorage.getItem('checkoutInfo');

      if (saved) {
        setOrder(JSON.parse(saved));
        sessionStorage.removeItem('lastOrder');
      } else if (checkoutInfo) {
        setOrder({
          orderNumber: orderNumber || 'HH-' + Date.now().toString(36).toUpperCase(),
          items: JSON.parse(checkoutInfo).items || [],
          subtotal: JSON.parse(checkoutInfo).subtotal || 0,
          total: JSON.parse(checkoutInfo).total || 0,
          email: JSON.parse(checkoutInfo).email || '',
          name: JSON.parse(checkoutInfo).name || '',
        });
        sessionStorage.removeItem('checkoutInfo');
      }

      // Try to fetch order from the API if orderNumber looks like a Stripe session ID
      if (orderNumber && orderNumber.startsWith('cs_')) {
        try {
          const res = await fetch(`${API_URL}/api/orders/${orderNumber}`);
          const data = await res.json();
          if (data.order) {
            setApiOrder(data.order);
          }
        } catch (err) {
          console.log('Order API not available:', err);
        }
      }

      setLoading(false);
    };

    loadOrder();
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="animate-pulse">
          <div className="w-20 h-20 mx-auto bg-earth-200 rounded-full mb-6" />
          <div className="h-8 bg-earth-200 rounded w-64 mx-auto mb-3" />
          <div className="h-4 bg-earth-100 rounded w-80 mx-auto" />
        </div>
      </div>
    );
  }

  const displayOrder = order || (apiOrder ? {
    orderNumber: apiOrder.id,
    items: apiOrder.items || [],
    subtotal: apiOrder.total || 0,
    total: apiOrder.total || 0,
    email: apiOrder.customer_email || '',
    name: apiOrder.customer_name || '',
  } : null);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20 text-center">
      {/* Success icon */}
      <div className="w-20 h-20 mx-auto bg-brand-100 rounded-full flex items-center justify-center mb-6">
        <svg className="w-10 h-10 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      </div>

      <h1 className="font-display text-3xl md:text-4xl font-bold text-earth-900 mb-3">
        Order Confirmed!
      </h1>
      <p className="text-lg text-earth-500">
        Thank you for your order. We'll send a confirmation to{' '}
        <span className="text-earth-900 font-medium">{displayOrder?.email || 'your email'}</span>.
      </p>

      {displayOrder ? (
        <div className="mt-8 card p-6 text-left">
          <div className="flex items-center justify-between pb-4 border-b border-earth-100">
            <div>
              <p className="text-sm text-earth-500">Order number</p>
              <p className="font-mono font-semibold text-earth-900">{displayOrder.orderNumber}</p>
            </div>
            <span className="bg-brand-100 text-brand-700 text-sm font-medium px-3 py-1 rounded-full">
              {apiOrder?.status === 'shipped' ? 'Shipped' : 'Confirmed'}
            </span>
          </div>

          {displayOrder.items && displayOrder.items.length > 0 && (
            <div className="py-4 space-y-3">
              {displayOrder.items.map((item: any, i: number) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-earth-50">
                      {item.images?.[0] ? (
                        <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-earth-100 flex items-center justify-center text-earth-300 text-xs">
                          {item.name?.[0] || '?'}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-earth-900">{item.name}</p>
                      <p className="text-xs text-earth-400">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-earth-100 space-y-1.5 text-sm">
            <div className="flex justify-between text-earth-600">
              <span>Subtotal</span>
              <span>${displayOrder.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-earth-600">
              <span>Shipping</span>
              <span>{displayOrder.subtotal >= 50 ? <span className="text-brand-600">Free</span> : '$5.99'}</span>
            </div>
            <div className="flex justify-between font-semibold text-earth-900 text-base pt-2 border-t border-earth-100">
              <span>Total</span>
              <span>${displayOrder.total.toFixed(2)}</span>
            </div>
          </div>

          {displayOrder.name && (
            <div className="mt-6 pt-4 border-t border-earth-100">
              <p className="text-sm text-earth-500 mb-1">Shipping to</p>
              <p className="font-medium text-earth-900">{displayOrder.name}</p>
            </div>
          )}

          {apiOrder?.tracking_number && (
            <div className="mt-4 pt-4 border-t border-earth-100 bg-brand-50 -mx-6 -mb-6 px-6 pb-6 rounded-b-xl">
              <p className="text-sm font-semibold text-brand-700 mb-1">📦 Shipped!</p>
              <p className="text-sm text-earth-600">
                Tracking: {apiOrder.tracking_number} ({apiOrder.carrier || 'Standard'})
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 card p-6">
          <p className="text-earth-500">Order details are not available right now. Check your email for confirmation.</p>
        </div>
      )}

      <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/products" className="btn-primary">
          Continue Shopping
        </Link>
        <Link to="/" className="btn-secondary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
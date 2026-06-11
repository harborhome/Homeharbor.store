import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { cart, removeItem, updateQuantity, clearCart, subtotal, itemCount } = useCart();

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <svg className="w-20 h-20 mx-auto text-earth-300 mb-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
        </svg>
        <h1 className="font-display text-3xl text-earth-900 mb-3">Your Cart is Empty</h1>
        <p className="text-earth-500 mb-8 max-w-md mx-auto">
          Looks like you haven't added anything yet. Browse our curated collection of home essentials.
        </p>
        <Link to="/products" className="btn-primary inline-block">
          Start Shopping
        </Link>
      </div>
    );
  }

  const shippingThreshold = 50;
  const shippingProgress = Math.min((subtotal / shippingThreshold) * 100, 100);
  const shippingRemaining = shippingThreshold - subtotal;
  const shipping = subtotal >= shippingThreshold ? 0 : 5.99;
  const total = subtotal + shipping;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="section-heading">Shopping Cart</h1>
        <button onClick={clearCart} className="text-sm text-earth-400 hover:text-red-500 transition-colors">
          Clear Cart
        </button>
      </div>

      {/* Free shipping progress */}
      <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 mb-8">
        {shippingProgress >= 100 ? (
          <p className="text-brand-700 text-sm font-medium flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            You've unlocked free shipping!
          </p>
        ) : (
          <p className="text-earth-600 text-sm">
            Add <span className="font-semibold text-brand-600">${shippingRemaining.toFixed(2)}</span> more for free shipping
          </p>
        )}
        <div className="mt-2 bg-white rounded-full h-2 overflow-hidden">
          <div
            className="bg-brand-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${shippingProgress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <div key={item.id} className="card p-4 flex gap-4">
              <Link to={`/products/${item.slug}`} className="w-24 h-24 rounded-lg overflow-hidden bg-earth-50 shrink-0">
                <img src={item.images?.[0]} alt={item.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item.slug}`}>
                  <h3 className="font-display font-semibold text-earth-900 hover:text-brand-600 transition-colors truncate">
                    {item.name}
                  </h3>
                </Link>
                <p className="text-sm text-earth-500 mt-0.5">{item.tagline}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-earth-200 rounded-lg">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-1.5 text-earth-600 hover:text-earth-900 hover:bg-earth-50 transition-colors"
                    >
                      −
                    </button>
                    <span className="px-3 py-1.5 text-sm font-medium text-earth-900 min-w-[2rem] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="px-3 py-1.5 text-earth-600 hover:text-earth-900 hover:bg-earth-50 transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-earth-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-earth-400 hover:text-red-500 transition-colors p-1"
                      aria-label="Remove item"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-display font-semibold text-xl text-earth-900 mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-earth-600">
                <span>Subtotal ({itemCount} items)</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-earth-600">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-brand-600 font-medium">Free</span> : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="border-t border-earth-100 pt-3 flex justify-between font-semibold text-earth-900 text-base">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="btn-primary w-full text-center mt-6 block text-base"
            >
              Checkout
            </Link>
            <Link to="/products" className="block text-center text-sm text-brand-600 hover:text-brand-700 mt-4">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
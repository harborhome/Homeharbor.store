import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  const discount = product.compareAt
    ? Math.round((1 - product.price / product.compareAt) * 100)
    : 0;

  return (
    <div className="card group flex flex-col">
      <Link to={`/products/${product.slug}`} className="relative aspect-[4/3] overflow-hidden rounded-t-xl bg-earth-50">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.isNew && (
            <span className="bg-brand-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              New
            </span>
          )}
          {discount > 0 && (
            <span className="bg-warm-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              {discount}% OFF
            </span>
          )}
        </div>
        {/* Quick add button overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100">
          <span className="bg-white text-earth-900 text-sm font-medium px-4 py-2 rounded-full shadow-md hover:bg-warm-50 transition-colors">
            Quick View
          </span>
        </div>
      </Link>

      <div className="flex-1 flex flex-col p-4">
        <p className="text-xs text-brand-600 font-medium uppercase tracking-wider mb-1">
          {product.category?.replace('-', ' ')}
        </p>
        <Link to={`/products/${product.slug}`}>
          <h3 className="font-display font-semibold text-earth-900 group-hover:text-brand-600 transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <p className="text-sm text-earth-500 mt-1 line-clamp-2">{product.tagline}</p>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mt-2">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'text-warm-400' : 'text-earth-200'}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
          </div>
          <span className="text-xs text-earth-400">({product.reviewCount})</span>
        </div>

        {/* Price and Add */}
        <div className="mt-auto pt-3 flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-earth-900">${product.price.toFixed(2)}</span>
            {product.compareAt && (
              <span className="ml-2 text-sm text-earth-400 line-through">${product.compareAt.toFixed(2)}</span>
            )}
          </div>
          <button
            onClick={(e) => {
              e.preventDefault();
              addItem(product);
            }}
            className="bg-brand-500 hover:bg-brand-600 text-white p-2.5 rounded-lg transition-all duration-200 hover:shadow-md hover:shadow-brand-500/25 active:scale-95"
            aria-label="Add to cart"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
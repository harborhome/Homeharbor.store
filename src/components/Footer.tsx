import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-earth-900 text-earth-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <span className="font-display text-lg font-bold text-white">HomeHarbor</span>
            </div>
            <p className="text-earth-400 text-sm leading-relaxed">
              Curated home & kitchen essentials for people who love their space. Every product tested, every order handled.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-white font-semibold mb-4">Shop</h3>
            <ul className="space-y-2.5">
              <li><Link to="/products" className="text-sm text-earth-400 hover:text-white transition-colors">All Products</Link></li>
              <li><Link to="/products?category=kitchen-tools" className="text-sm text-earth-400 hover:text-white transition-colors">Kitchen Tools</Link></li>
              <li><Link to="/products?category=home-decor" className="text-sm text-earth-400 hover:text-white transition-colors">Home Decor</Link></li>
              <li><Link to="/products?category=home-organization" className="text-sm text-earth-400 hover:text-white transition-colors">Organization</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-display text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-2.5">
              <li><Link to="/about" className="text-sm text-earth-400 hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="text-sm text-earth-400 hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-white font-semibold mb-4">Support</h3>
            <ul className="space-y-2.5">
              <li className="text-sm text-earth-400">hello@homeharbor.com</li>
              <li className="text-sm text-earth-400">1-800-HOMEBUY</li>
              <li className="text-sm text-earth-400">Orders ship within 24hrs</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-earth-800 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-earth-500">
            &copy; {new Date().getFullYear()} HomeHarbor. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-earth-500">
            <span className="text-xs">Quality tested • Free shipping over $50 • 30-day returns</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
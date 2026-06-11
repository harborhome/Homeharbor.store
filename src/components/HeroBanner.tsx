import { Link } from 'react-router-dom';

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-earth-900 via-earth-800 to-brand-900">
      {/* Pattern overlay */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="max-w-2xl">
          <span className="inline-block bg-brand-500/20 text-brand-200 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
            New Collection — Spring 2025
          </span>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
            Your Home<br />
            <span className="text-brand-300">Deserves Better</span>
          </h1>
          <p className="mt-5 text-lg md:text-xl text-earth-300 max-w-xl leading-relaxed">
            Curated kitchen gadgets and home essentials that make daily life simpler, 
            more beautiful, and a little more fun.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Link to="/products" className="btn-primary text-center text-base">
              Shop Best Sellers
            </Link>
            <Link to="/about" className="bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-medium rounded-lg px-6 py-3 border border-white/20 transition-all text-center text-base">
              Our Story
            </Link>
          </div>
        </div>
      </div>

      {/* Decorative element */}
      <div className="absolute bottom-0 right-0 w-64 h-64 md:w-96 md:h-96 bg-brand-500/10 rounded-full blur-3xl" />
      <div className="absolute top-20 right-20 w-32 h-32 bg-warm-500/10 rounded-full blur-2xl" />
    </section>
  );
}
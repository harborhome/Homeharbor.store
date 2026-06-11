export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      {/* Hero */}
      <div className="text-center mb-16">
        <span className="text-brand-600 text-sm font-semibold uppercase tracking-wider">About Us</span>
        <h1 className="section-heading mt-2">Our Story</h1>
        <p className="mt-4 text-lg text-earth-500 max-w-2xl mx-auto leading-relaxed">
          HomeHarbor was founded on a simple belief: your home should make you happy. 
          We find the best kitchen gadgets and home essentials so you don't have to.
        </p>
      </div>

      {/* Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {[
          {
            title: 'Curated, Not Crowded',
            desc: 'We test every product before it hits our shelves. No junk, no fluff — just things we\'d use in our own kitchens.',
            icon: '🎯',
          },
          {
            title: 'Quality You Can Trust',
            desc: 'We source from reliable manufacturers and stand behind every item with a 30-day satisfaction guarantee.',
            icon: '✅',
          },
          {
            title: 'Hassle-Free Shopping',
            desc: 'Orders ship directly from our suppliers to your door. Automated tracking, easy returns, and real human support.',
            icon: '✨',
          },
        ].map(v => (
          <div key={v.title} className="card p-6 text-center">
            <span className="text-4xl block mb-4">{v.icon}</span>
            <h3 className="font-display font-semibold text-earth-900 text-lg mb-2">{v.title}</h3>
            <p className="text-earth-500 text-sm leading-relaxed">{v.desc}</p>
          </div>
        ))}
      </div>

      {/* Story */}
      <div className="prose prose-earth max-w-none">
        <div className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-earth-100">
          <h2 className="font-display text-2xl font-semibold text-earth-900 mb-4">How It Started</h2>
          <p className="text-earth-600 leading-relaxed mb-4">
            HomeHarbor began in a small apartment kitchen. Our founder, frustrated by endless 
            scrolling through mediocre products, decided there had to be a better way. 
            She started testing kitchen gadgets herself — ordering the best from around the world, 
            using them in her own cooking, and sharing only the ones that actually worked.
          </p>
          <p className="text-earth-600 leading-relaxed mb-4">
            What started as a blog post turned into a spreadsheet, then a group chat, 
            and eventually HomeHarbor. Today, we work with a network of trusted suppliers 
            to bring you curated home essentials at honest prices.
          </p>
          <p className="text-earth-600 leading-relaxed">
            Every product on our site has been tested by a real person in a real home. 
            If it doesn't earn a permanent spot in our kitchens, it doesn't make it to yours.
          </p>
        </div>
      </div>
    </div>
  );
}
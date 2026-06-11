import { useState } from 'react';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // In production, this would send via an API
    setSent(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="text-center mb-12">
        <span className="text-brand-600 text-sm font-semibold uppercase tracking-wider">Get in Touch</span>
        <h1 className="section-heading mt-2">Contact Us</h1>
        <p className="mt-4 text-lg text-earth-500 max-w-xl mx-auto">
          Have a question about a product, your order, or just want to say hi? We'd love to hear from you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {[
          { icon: '📧', title: 'Email', info: 'hello@homeharbor.com', sub: 'We reply within 24 hours' },
          { icon: '📞', title: 'Phone', info: '1-800-HOMEBUY', sub: 'Mon–Fri, 9am–6pm EST' },
          { icon: '💬', title: 'Live Chat', info: 'Chat with us', sub: 'Available 24/7' },
        ].map(c => (
          <div key={c.title} className="card p-6 text-center">
            <span className="text-3xl block mb-3">{c.icon}</span>
            <h3 className="font-display font-semibold text-earth-900">{c.title}</h3>
            <p className="text-brand-600 font-medium text-sm mt-1">{c.info}</p>
            <p className="text-earth-400 text-xs mt-1">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-earth-100">
        <h2 className="font-display text-2xl font-semibold text-earth-900 mb-6 text-center">Send Us a Message</h2>

        {sent ? (
          <div className="text-center py-8">
            <svg className="w-16 h-16 mx-auto text-brand-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
            </svg>
            <p className="text-lg font-medium text-earth-900 mb-1">Message Sent!</p>
            <p className="text-earth-500">We'll get back to you within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-lg mx-auto space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <input type="text" name="name" placeholder="Your name" required
                value={formData.name} onChange={handleChange} className="input-field" />
              <input type="email" name="email" placeholder="Your email" required
                value={formData.email} onChange={handleChange} className="input-field" />
            </div>
            <input type="text" name="subject" placeholder="Subject" required
              value={formData.subject} onChange={handleChange} className="input-field" />
            <textarea name="message" placeholder="Your message..." rows={5} required
              value={formData.message} onChange={handleChange} className="input-field resize-none" />
            <button type="submit" className="btn-primary w-full text-base py-4">
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
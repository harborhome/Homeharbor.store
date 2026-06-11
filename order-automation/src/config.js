/**
 * HomeHarbor Order Automation - Configuration
 *
 * Central config loaded from environment variables.
 * All secrets should be set in .env (never committed).
 */

require("dotenv").config();

const config = {
  // Stripe
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  },

  // Resend (transactional emails)
  resend: {
    apiKey: process.env.RESEND_API_KEY,
  },

  // Store
  store: {
    name: process.env.STORE_NAME || "HomeHarbor",
    email: process.env.STORE_EMAIL || "noreply@homeharbor.store",
  },

  // Supplier
  supplier: {
    email: process.env.SUPPLIER_EMAIL || "orders@supplier.example.com",
  },

  // Server
  port: parseInt(process.env.PORT || "3001", 10),

  // Validate required config on startup
  validate() {
    const required = [
      { key: "stripe.secretKey", value: this.stripe.secretKey, name: "STRIPE_SECRET_KEY" },
      { key: "stripe.webhookSecret", value: this.stripe.webhookSecret, name: "STRIPE_WEBHOOK_SECRET" },
      { key: "resend.apiKey", value: this.resend.apiKey, name: "RESEND_API_KEY" },
    ];

    const missing = required.filter((r) => !r.value);
    if (missing.length > 0) {
      console.warn(
        "⚠️  Missing required environment variables:",
        missing.map((m) => m.name).join(", ")
      );
      console.warn("   The server will start but some features may not work.");
    }
  },
};

module.exports = config;
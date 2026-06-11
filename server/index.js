/**
 * HomeHarbor Order Automation Server
 *
 * Express server that:
 *  1. Exposes a Stripe webhook endpoint at POST /webhook/stripe
 *  2. Provides order tracking/lookup endpoints
 *  3. Provides a health check endpoint
 *  4. Exposes a manual tracking-update endpoint (for supplier responses)
 */

const express = require("express");
const cors = require("cors");
const config = require("./config");
const { handleWebhookEvent } = require("./stripe-webhook");
const {
  getOrderById,
  getOrderBySessionId,
  updateOrderTracking,
  ensureOrdersTable,
} = require("./order-processor");
const { sendShippingUpdate } = require("./email-service");
const { createCheckoutSession } = require("./checkout");

// Validate config on startup
config.validate();

const app = express();

// Middleware
app.use(cors());

// ==========================================
// Stripe webhook — MUST use raw body for signature verification
// ==========================================
app.post(
  "/webhook/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const signature = req.headers["stripe-signature"];

      if (!signature) {
        return res.status(400).json({ error: "Missing stripe-signature header" });
      }

      const result = await handleWebhookEvent(req.body, signature);

      if (result.handled) {
        res.json({ received: true, orderId: result.order?.id });
      } else {
        res.json({ received: true, handled: false });
      }
    } catch (err) {
      console.error("❌ Webhook error:", err.message);
      res.status(400).json({ error: err.message });
    }
  }
);

// ==========================================
// API routes — JSON body parsing
// ==========================================
app.use(express.json());

/**
 * Health check
 */
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    service: "homeharbor-order-automation",
    timestamp: new Date().toISOString(),
    resendConfigured: !!config.resend.apiKey,
    stripeConfigured: !!config.stripe.secretKey,
  });
});

/**
 * Create a Stripe Checkout Session
 * The customer is redirected to Stripe's hosted checkout page.
 */
app.post("/api/checkout/create-session", async (req, res) => {
  try {
    const { items, successUrl, cancelUrl } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" });
    }

    const baseUrl = process.env.STORE_URL || `${req.protocol}://${req.get("host")}`.replace(/:3001/, ":5173");
    const success = successUrl || `${baseUrl}/order-confirmation/{CHECKOUT_SESSION_ID}`;
    const cancel = cancelUrl || `${baseUrl}/cart`;

    const session = await createCheckoutSession(items, success, cancel);

    res.json({
      url: session.url,
      sessionId: session.id,
    });
  } catch (err) {
    console.error("❌ Checkout session creation error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * Lookup order by ID
 */
app.get("/api/orders/:id", async (req, res) => {
  try {
    const { id } = req.params;
    let order = await getOrderById(id);

    if (!order) {
      // Try as Stripe session ID
      order = await getOrderBySessionId(id);
    }

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Parse JSON fields
    try {
      order.items = JSON.parse(order.items_json || "[]");
      order.shippingAddress = JSON.parse(order.shipping_address_json || "{}");
    } catch (e) {
      // Keep raw strings if parse fails
    }

    // Remove internal fields
    delete order.items_json;
    delete order.shipping_address_json;

    res.json({ order });
  } catch (err) {
    console.error("❌ Order lookup error:", err.message);
    res.status(500).json({ error: "Failed to look up order" });
  }
});

/**
 * Update tracking information for an order.
 * Called when supplier provides tracking details.
 * Also sends shipping update email to customer.
 */
app.post("/api/orders/:id/tracking", async (req, res) => {
  try {
    const { id } = req.params;
    const { trackingNumber, carrier } = req.body;

    if (!trackingNumber) {
      return res.status(400).json({ error: "trackingNumber is required" });
    }

    const order = await getOrderById(id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Update in database
    const updated = await updateOrderTracking(id, trackingNumber, carrier || "Standard");
    if (!updated) {
      return res.status(500).json({ error: "Failed to update tracking" });
    }

    // Parse items for email
    try {
      order.items = JSON.parse(order.items_json || "[]");
    } catch (e) {
      order.items = [];
    }

    // Send shipping update to customer
    try {
      await sendShippingUpdate(order.customer_email, {
        id: order.id,
        items: order.items,
      }, trackingNumber, carrier || "Standard");
    } catch (err) {
      console.error(`⚠️ Failed to send shipping update email: ${err.message}`);
    }

    res.json({
      success: true,
      message: `Tracking updated for order #${id}`,
      tracking: { number: trackingNumber, carrier: carrier || "Standard" },
    });
  } catch (err) {
    console.error("❌ Tracking update error:", err.message);
    res.status(500).json({ error: "Failed to update tracking" });
  }
});

/**
 * List recent orders (for store dashboard)
 */
app.get("/api/orders", async (req, res) => {
  const { execSync } = require("child_process");
  const limit = Math.min(parseInt(req.query.limit || "20"), 100);

  try {
    const sql = `SELECT * FROM orders ORDER BY created_at DESC LIMIT ${limit}`;
    const output = execSync(`team-db "${sql}"`, { timeout: 10000, encoding: "utf-8" });
    const orders = JSON.parse(output);

    // Parse JSON fields for each order
    orders.forEach((o) => {
      try {
        o.items = JSON.parse(o.items_json || "[]");
        o.shippingAddress = JSON.parse(o.shipping_address_json || "{}");
      } catch (e) {
        o.items = [];
        o.shippingAddress = {};
      }
      delete o.items_json;
      delete o.shipping_address_json;
    });

    res.json({ orders, count: orders.length });
  } catch (err) {
    console.error("❌ List orders error:", err.message);
    res.status(500).json({ error: "Failed to list orders" });
  }
});

// ==========================================
// Start server
// ==========================================
async function start() {
  // Ensure database table exists
  await ensureOrdersTable();

  app.listen(config.port, "0.0.0.0", () => {
    console.log(`
╔══════════════════════════════════════════════╗
║        HomeHarbor Order Automation           ║
║══════════════════════════════════════════════║
║  Server:   http://0.0.0.0:${config.port}             ║
║  Health:   http://0.0.0.0:${config.port}/health      ║
║  Webhook:  POST /webhook/stripe              ║
║  Orders:   GET  /api/orders                  ║
║            GET  /api/orders/:id              ║
║  Tracking: POST /api/orders/:id/tracking     ║
╚══════════════════════════════════════════════╝
    `);
  });
}

start().catch((err) => {
  console.error("❌ Failed to start server:", err);
  process.exit(1);
});
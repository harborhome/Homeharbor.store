/**
 * HomeHarbor Order Automation - Order Processor
 *
 * Core logic for processing incoming orders from Stripe:
 *  1. Extract order data from Stripe checkout session
 *  2. Store order in the shared database (team-db)
 *  3. Send confirmation email to customer
 *  4. Send fulfillment request to supplier
 *  5. Return processed order object
 */

const { sendOrderConfirmation, sendSupplierNotification } = require("./email-service");
const config = require("./config");

/**
 * Extract a normalized order object from a Stripe Checkout Session
 * and its expanded line items + customer details.
 *
 * @param {object} session - Stripe Checkout Session object
 * @param {Array} lineItems - Expanded line items from the session
 * @returns {object} Normalized order
 */
function extractOrderFromStripeSession(session, lineItems) {
  const shippingDetails = session.shipping_details || {};
  const address = shippingDetails.address || {};

  const items = lineItems.map((item) => ({
    name: item.description,
    sku: item.price?.product || null,
    quantity: item.quantity,
    price: item.amount_total / 100, // Stripe amounts are in cents
    amount_total: item.amount_total / 100,
  }));

  const total = items.reduce((sum, item) => sum + item.amount_total, 0);

  return {
    id: session.id, // Use Stripe session ID as order ID
    stripeSessionId: session.id,
    stripePaymentIntentId: session.payment_intent,
    customerEmail: session.customer_details?.email || "unknown@email.com",
    customerName: session.customer_details?.name || "Valued Customer",
    total,
    items,
    shippingAddress: {
      name: shippingDetails.name || session.customer_details?.name || "",
      line1: address.line1 || "",
      line2: address.line2 || "",
      city: address.city || "",
      state: address.state || "",
      postalCode: address.postal_code || "",
      country: address.country || "",
    },
    status: "confirmed",
    createdAt: new Date().toISOString(),
    trackingNumber: null,
    carrier: null,
  };
}

/**
 * Process a completed order from Stripe checkout.
 *  1. Normalize the order data
 *  2. Store in database (team-db)
 *  3. Send confirmation to customer
 *  4. Send fulfillment request to supplier
 *
 * @param {object} session - Stripe Checkout Session
 * @param {Array} lineItems - Expanded Stripe line items
 * @returns {object} Processed order
 */
async function processOrder(session, lineItems) {
  console.log(`🔄 Processing order from Stripe session: ${session.id}`);

  const order = extractOrderFromStripeSession(session, lineItems);
  console.log(`📦 Order #${order.id} — ${order.items.length} item(s), $${order.total.toFixed(2)}`);

  // 1. Store order in team database
  await storeOrderInDb(order);

  // 2. Send order confirmation to customer
  try {
    await sendOrderConfirmation(order.customerEmail, order);
    console.log(`✅ Confirmation sent to ${order.customerEmail}`);
  } catch (err) {
    console.error(`⚠️ Failed to send confirmation email: ${err.message}`);
    // Don't fail the order — still process it
  }

  // 3. Send fulfillment request to supplier
  try {
    await sendSupplierNotification(order);
    console.log(`✅ Supplier notified at ${config.supplier.email}`);
  } catch (err) {
    console.error(`⚠️ Failed to notify supplier: ${err.message}`);
  }

  console.log(`✅ Order #${order.id} processed successfully`);
  return order;
}

/**
 * Store order data in the shared team database (Turso).
 * Uses the team-db CLI to write order records.
 */
async function storeOrderInDb(order) {
  const { execSync } = require("child_process");

  const itemsJson = JSON.stringify(order.items).replace(/'/g, "''");
  const shippingJson = JSON.stringify(order.shippingAddress).replace(/'/g, "''");

  const sql = `
    INSERT OR REPLACE INTO orders (
      id, stripe_session_id, stripe_payment_intent_id,
      customer_email, customer_name, total,
      items_json, shipping_address_json,
      status, tracking_number, carrier, created_at
    ) VALUES (
      '${order.id.replace(/'/g, "''")}',
      '${order.stripeSessionId.replace(/'/g, "''")}',
      '${(order.stripePaymentIntentId || "").replace(/'/g, "''")}',
      '${order.customerEmail.replace(/'/g, "''")}',
      '${order.customerName.replace(/'/g, "''")}',
      ${order.total},
      '${itemsJson}',
      '${shippingJson}',
      '${order.status}',
      ${order.trackingNumber ? `'${order.trackingNumber.replace(/'/g, "''")}'` : "NULL"},
      ${order.carrier ? `'${order.carrier.replace(/'/g, "''")}'` : "NULL"},
      '${order.createdAt}'
    )
  `;

  try {
    execSync(`team-db "${sql}"`, { timeout: 10000 });
    console.log(`💾 Order #${order.id} stored in database`);
  } catch (err) {
    console.error(`⚠️ Failed to store order in DB: ${err.message}`);
    // The orders table might not exist yet — we should create it
    console.log("🔄 Attempting to create orders table first...");
    await ensureOrdersTable();
    try {
      execSync(`team-db "${sql}"`, { timeout: 10000 });
      console.log(`💾 Order #${order.id} stored in database`);
    } catch (retryErr) {
      console.error(`❌ Failed to store order even after creating table: ${retryErr.message}`);
    }
  }
}

/**
 * Ensure the orders table exists in the shared database.
 */
async function ensureOrdersTable() {
  const { execSync } = require("child_process");

  const createSql = `
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      stripe_session_id TEXT,
      stripe_payment_intent_id TEXT,
      customer_email TEXT NOT NULL,
      customer_name TEXT,
      total REAL NOT NULL,
      items_json TEXT,
      shipping_address_json TEXT,
      status TEXT DEFAULT 'confirmed',
      tracking_number TEXT,
      carrier TEXT,
      created_at TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    )
  `;

  try {
    execSync(`team-db "${createSql}"`, { timeout: 10000 });
    console.log("✅ Orders table created/verified");
  } catch (err) {
    console.error(`❌ Failed to create orders table: ${err.message}`);
  }
}

/**
 * Update an order's tracking information.
 */
async function updateOrderTracking(orderId, trackingNumber, carrier) {
  const { execSync } = require("child_process");

  const sql = `
    UPDATE orders
    SET status = 'shipped',
        tracking_number = '${trackingNumber.replace(/'/g, "''")}',
        carrier = '${carrier.replace(/'/g, "''")}',
        updated_at = datetime('now')
    WHERE id = '${orderId.replace(/'/g, "''")}'
  `;

  try {
    execSync(`team-db "${sql}"`, { timeout: 10000 });
    console.log(`📦 Order #${orderId} updated with tracking: ${trackingNumber} (${carrier})`);
    return true;
  } catch (err) {
    console.error(`❌ Failed to update order tracking: ${err.message}`);
    return false;
  }
}

/**
 * Get order by its Stripe session ID.
 */
async function getOrderBySessionId(stripeSessionId) {
  const { execSync } = require("child_process");

  const sql = `
    SELECT * FROM orders
    WHERE stripe_session_id = '${stripeSessionId.replace(/'/g, "''")}'
  `;

  try {
    const output = execSync(`team-db "${sql}"`, { timeout: 10000, encoding: "utf-8" });
    const rows = JSON.parse(output);
    return rows.length > 0 ? rows[0] : null;
  } catch (err) {
    console.error(`❌ Failed to query order: ${err.message}`);
    return null;
  }
}

/**
 * Get order by its internal order ID.
 */
async function getOrderById(orderId) {
  const { execSync } = require("child_process");

  const sql = `
    SELECT * FROM orders
    WHERE id = '${orderId.replace(/'/g, "''")}'
  `;

  try {
    const output = execSync(`team-db "${sql}"`, { timeout: 10000, encoding: "utf-8" });
    const rows = JSON.parse(output);
    return rows.length > 0 ? rows[0] : null;
  } catch (err) {
    console.error(`❌ Failed to query order: ${err.message}`);
    return null;
  }
}

module.exports = {
  processOrder,
  extractOrderFromStripeSession,
  storeOrderInDb,
  updateOrderTracking,
  getOrderBySessionId,
  getOrderById,
  ensureOrdersTable,
};
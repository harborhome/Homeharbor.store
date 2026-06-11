/**
 * HomeHarbor Order Automation - Stripe Webhook Handler
 *
 * Receives and processes Stripe webhook events:
 *  - checkout.session.completed → Process the order
 *
 * Verifies webhook signatures for security.
 */

const config = require("./config");
const { processOrder } = require("./order-processor");

/**
 * Handle an incoming Stripe webhook event.
 * Verifies signature, then dispatches to the right handler.
 *
 * @param {string} rawBody - Raw request body (buffer/string)
 * @param {string} signature - Stripe signature header
 * @returns {object} { handled: boolean, order?: object }
 */
async function handleWebhookEvent(rawBody, signature) {
  const stripe = require("stripe")(config.stripe.secretKey);

  let event;

  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, config.stripe.webhookSecret);
  } catch (err) {
    console.error("❌ Webhook signature verification failed:", err.message);
    throw new Error(`Signature verification failed: ${err.message}`);
  }

  console.log(`🔔 Stripe webhook received: ${event.type} (id: ${event.id})`);

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;

      // Retrieve expanded line items so we have product names/prices
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id);

      const order = await processOrder(session, lineItems.data);
      return { handled: true, order };
    }

    case "checkout.session.expired": {
      console.log(`⏰ Checkout session expired: ${event.data.object.id}`);
      return { handled: true };
    }

    default: {
      console.log(`ℹ️ Unhandled event type: ${event.type}`);
      return { handled: false };
    }
  }
}

module.exports = {
  handleWebhookEvent,
};
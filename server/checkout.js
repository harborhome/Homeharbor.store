/**
 * HomeHarbor - Stripe Checkout Session creation
 * This creates a Stripe Checkout Session and redirects the customer
 * to Stripe's hosted payment page.
 */
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

/**
 * Create a Stripe Checkout Session from cart items.
 */
async function createCheckoutSession(items, successUrl, cancelUrl) {
  if (!items || items.length === 0) {
    throw new Error("Cart is empty");
  }

  const lineItems = items.map((item) => ({
    price_data: {
      currency: "usd",
      product_data: {
        name: item.name,
        images: item.images || [],
        description: item.tagline || "",
      },
      unit_amount: Math.round(item.price * 100), // Stripe uses cents
    },
    quantity: item.quantity || 1,
  }));

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    success_url: successUrl,
    cancel_url: cancelUrl,
    shipping_address_collection: {
      allowed_countries: ["US", "CA"],
    },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: 0, currency: "usd" },
          display_name: "Free shipping",
          delivery_estimate: {
            minimum: { unit: "business_day", value: 5 },
            maximum: { unit: "business_day", value: 10 },
          },
        },
      },
    ],
  });

  return session;
}

module.exports = { createCheckoutSession };

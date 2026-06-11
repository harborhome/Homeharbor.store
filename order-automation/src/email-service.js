/**
 * HomeHarbor Order Automation - Email Service
 *
 * Sends transactional emails using Resend:
 *  - Order confirmation to the customer
 *  - New order notification to the supplier
 *  - Shipping/tracking update to the customer
 */

const config = require("./config");

let resendClient = null;

function getClient() {
  if (!resendClient && config.resend.apiKey) {
    const { Resend } = require("resend");
    resendClient = new Resend(config.resend.apiKey);
  }
  return resendClient;
}

/**
 * Send an email using Resend.
 * Falls back to logging if Resend is not configured.
 */
async function sendEmail({ to, subject, html, from }) {
  const client = getClient();
  const fromAddress = from || `${config.store.name} <${config.store.email}>`;

  if (!client) {
    console.log("📧 [EMAIL LOG] To:", to);
    console.log("📧 [EMAIL LOG] From:", fromAddress);
    console.log("📧 [EMAIL LOG] Subject:", subject);
    console.log("📧 [EMAIL LOG] Body:", html.substring(0, 200) + "...");
    console.log("📧 [EMAIL LOG] (Resend not configured — email logged only)");
    return { logged: true, to, subject };
  }

  try {
    const { data, error } = await client.emails.send({
      from: fromAddress,
      to,
      subject,
      html,
    });

    if (error) {
      console.error("❌ Resend error:", error);
      throw new Error(`Failed to send email: ${error.message}`);
    }

    console.log(`✅ Email sent to ${to} — subject: "${subject}" — id: ${data?.id}`);
    return { success: true, id: data?.id };
  } catch (err) {
    console.error("❌ Failed to send email:", err.message);
    throw err;
  }
}

/**
 * Email templates
 */
const templates = {
  orderConfirmation(order) {
    const itemsHtml = order.items
      .map(
        (item) => `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">$${item.price.toFixed(2)}</td>
          </tr>
        `
      )
      .join("");

    return `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #1a1a2e; margin: 0;">${config.store.name}</h1>
          <p style="color: #666;">Order Confirmation</p>
        </div>

        <div style="background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <p style="margin: 0; color: #166534; font-weight: 600;">✅ Order confirmed! Thank you for your purchase.</p>
        </div>

        <div style="margin-bottom: 24px;">
          <h2 style="color: #333; font-size: 18px;">Order #${order.id}</h2>
          <p style="color: #666;">Placed on ${new Date(order.createdAt).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
          <thead>
            <tr style="background: #f9fafb;">
              <th style="padding: 10px; text-align: left; font-weight: 600; color: #333;">Item</th>
              <th style="padding: 10px; text-align: center; font-weight: 600; color: #333;">Qty</th>
              <th style="padding: 10px; text-align: right; font-weight: 600; color: #333;">Price</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding: 10px; text-align: right; font-weight: 600;">Total</td>
              <td style="padding: 10px; text-align: right; font-weight: 600; font-size: 18px;">$${order.total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        <div style="margin-bottom: 24px;">
          <h3 style="color: #333; font-size: 16px;">Shipping Address</h3>
          <p style="color: #666; margin: 4px 0;">
            ${order.shippingAddress.name}<br>
            ${order.shippingAddress.line1}<br>
            ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br>
            ${order.shippingAddress.country}
          </p>
        </div>

        <div style="background: #f9fafb; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <p style="margin: 0; color: #666; font-size: 14px;">
            📦 Your order is being processed. You'll receive a shipping update with tracking information once it ships.
          </p>
        </div>

        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px; text-align: center;">
          ${config.store.name} — Curated home & kitchen essentials<br>
          Questions? Reply to this email and we'll help.
        </p>
      </body>
      </html>
    `;
  },

  supplierNotification(order) {
    const itemsHtml = order.items
      .map(
        (item) => `
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${item.name}</td>
            <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.sku || "—"}</td>
            <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${item.quantity}</td>
          </tr>
        `
      )
      .join("");

    return `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="margin-bottom: 24px;">
          <h1 style="color: #1a1a2e; margin: 0; font-size: 20px;">🆕 New Order — ${config.store.name}</h1>
          <p style="color: #666;">Please fulfill this order at your earliest convenience.</p>
        </div>

        <div style="margin-bottom: 16px;">
          <h2 style="color: #333; font-size: 16px;">Order #${order.id}</h2>
          <p style="color: #666;">Placed: ${new Date(order.createdAt).toISOString()}</p>
        </div>

        <h3 style="color: #333; font-size: 14px;">Items to Ship</h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f0f0f0;">
              <th style="padding: 8px; text-align: left;">Product</th>
              <th style="padding: 8px; text-align: center;">SKU</th>
              <th style="padding: 8px; text-align: center;">Qty</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <h3 style="color: #333; font-size: 14px;">Shipping Address</h3>
        <p style="color: #333; margin: 4px 0;">
          ${order.shippingAddress.name}<br>
          ${order.shippingAddress.line1}<br>
          ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}<br>
          ${order.shippingAddress.country}
        </p>

        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px;">
          This is an automated order notification from ${config.store.name}.<br>
          After shipping, please reply with the tracking number so we can update the customer.
        </p>
      </body>
      </html>
    `;
  },

  shippingUpdate(order, trackingNumber, carrier) {
    return `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #1a1a2e; margin: 0;">${config.store.name}</h1>
          <p style="color: #666;">Shipping Update</p>
        </div>

        <div style="background: #eff6ff; border: 1px solid #93c5fd; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <p style="margin: 0; color: #1e40af; font-weight: 600;">📦 Your order has shipped!</p>
        </div>

        <div style="margin-bottom: 24px;">
          <h2 style="color: #333; font-size: 18px;">Order #${order.id}</h2>
          <p style="color: #666;">${order.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}</p>
        </div>

        <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
          <p style="margin: 0 0 8px 0; color: #333;">
            <strong>Carrier:</strong> ${carrier || "Standard Shipping"}
          </p>
          <p style="margin: 0 0 8px 0; color: #333;">
            <strong>Tracking Number:</strong> 
            <span style="font-family: monospace; background: #eee; padding: 2px 6px; border-radius: 4px;">${trackingNumber}</span>
          </p>
          <p style="margin: 0; color: #666; font-size: 14px;">
            You can track your package using the tracking number above on the carrier's website.
          </p>
        </div>

        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px; text-align: center;">
          ${config.store.name} — Curated home & kitchen essentials<br>
          Questions about your order? Reply to this email.
        </p>
      </body>
      </html>
    `;
  },
};

/**
 * Send order confirmation to the customer
 */
async function sendOrderConfirmation(customerEmail, order) {
  return sendEmail({
    to: customerEmail,
    subject: `Order Confirmed — #${order.id}`,
    html: templates.orderConfirmation(order),
  });
}

/**
 * Send new order notification to the supplier
 */
async function sendSupplierNotification(order) {
  return sendEmail({
    to: config.supplier.email,
    subject: `🆕 New Order #${order.id} — Please fulfill`,
    html: templates.supplierNotification(order),
  });
}

/**
 * Send shipping update with tracking to the customer
 */
async function sendShippingUpdate(customerEmail, order, trackingNumber, carrier) {
  return sendEmail({
    to: customerEmail,
    subject: `📦 Your Order #${order.id} Has Shipped!`,
    html: templates.shippingUpdate(order, trackingNumber, carrier),
  });
}

module.exports = {
  sendEmail,
  sendOrderConfirmation,
  sendSupplierNotification,
  sendShippingUpdate,
};
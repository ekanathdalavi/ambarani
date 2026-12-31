import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter;
function getTransporter() {
  if (!env.SMTP_HOST) return null;
  transporter ??= nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  return transporter;
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

async function sendEmail({ to, subject, text, html }) {
  const t = getTransporter();
  if (!t) {
    if (env.NODE_ENV === "production") throw new Error("Email (SMTP) is not configured");
    console.log(`\n[DEV EMAIL]\nTo: ${to}\nSubject: ${subject}\n\n${text}\n`);
    return;
  }
  await t.sendMail({ from: env.EMAIL_FROM, to, subject, text, html });
}

export function sendPasswordResetEmail({ to, name, resetUrl, minutes }) {
  const text = `Hello ${name},\n\nUse this link to reset your AMBARANI password. It works for ${minutes} minutes:\n${resetUrl}\n\nIf you did not ask for this, you can ignore this email.`;
  const html = `<p>Hello ${escapeHtml(name)},</p><p>Use this link to reset your AMBARANI password. It works for ${minutes} minutes:</p><p><a href="${resetUrl}">Reset my password</a></p><p>If you did not ask for this, you can ignore this email.</p>`;
  return sendEmail({ to, subject: "Reset your AMBARANI password", text, html });
}

export function sendTestEmail(to) {
  return sendEmail({
    to,
    subject: "AMBARANI test email",
    text: "If you can read this, email sending works.",
    html: "<p>If you can read this, email sending works.</p>",
  });
}


const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export function sendOrderConfirmationEmail({ to, name, order }) {
  const a = order.shippingAddress;
  const addressLines = [a.fullName, `${a.line1}${a.line2 ? `, ${a.line2}` : ""}`, `${a.city}, ${a.state} ${a.pincode}`, `Phone: ${a.phone}`];

  const itemsText = order.items.map((i) => `${i.name} x ${i.quantity}   ${inr(i.price * i.quantity)}`).join("\n");
  const text = [
    `Hello ${name},`,
    "",
    `Thank you for your order ${order.orderNumber}. We have received your payment of ${inr(order.total)}.`,
    "",
    itemsText,
    "",
    `Delivery: ${order.shippingCharge ? inr(order.shippingCharge) : "Free"}`,
    order.discount ? `Coupon discount: -${inr(order.discount)}` : null,
    `Total paid: ${inr(order.total)}`,
    "",
    "Delivering to:",
    ...addressLines,
    "",
    "We will email you when your order ships.",
    "",
    "With grace,",
    "AMBARANI",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:4px 12px 4px 0">${escapeHtml(i.name)} &times; ${i.quantity}</td><td style="text-align:right">${inr(i.price * i.quantity)}</td></tr>`
    )
    .join("");
  const html = `
    <p>Hello ${escapeHtml(name)},</p>
    <p>Thank you for your order <strong>${escapeHtml(order.orderNumber)}</strong>. We have received your payment of <strong>${inr(order.total)}</strong>.</p>
    <table style="border-collapse:collapse">${rows}</table>
    <p>Delivery: ${order.shippingCharge ? inr(order.shippingCharge) : "Free"}${order.discount ? `<br>Coupon discount: -${inr(order.discount)}` : ""}<br><strong>Total paid: ${inr(order.total)}</strong></p>
    <p><strong>Delivering to</strong><br>${addressLines.map(escapeHtml).join("<br>")}</p>
    <p>We will email you when your order ships.</p>
    <p>With grace,<br>AMBARANI</p>`;

  return sendEmail({ to, subject: `Your AMBARANI order ${order.orderNumber} is confirmed`, text, html });
}


const wrap = (name, bodyHtml) => `<p>Hello ${escapeHtml(name)},</p>${bodyHtml}<p>With grace,<br>AMBARANI</p>`;

export function sendShippedEmail({ to, name, order }) {
  const s = order.shipment ?? {};
  const lines = [
    s.courier && `Courier: ${s.courier}`,
    s.trackingNumber && `Tracking number: ${s.trackingNumber}`,
    s.trackingUrl && `Track your parcel: ${s.trackingUrl}`,
  ].filter(Boolean);

  const text = [
    `Hello ${name},`,
    "",
    `Good news! Your order ${order.orderNumber} has been shipped.`,
    ...lines,
    "",
    `Delivering to: ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.pincode}`,
    "",
    "With grace,",
    "AMBARANI",
  ].join("\n");

  const html = wrap(
    name,
    `<p>Good news! Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been shipped.</p><p>${lines
      .map((l) => escapeHtml(l))
      .join("<br>")}</p>${
      s.trackingUrl ? `<p><a href="${escapeHtml(s.trackingUrl)}">Track your parcel</a></p>` : ""
    }`
  );
  return sendEmail({ to, subject: `Your AMBARANI order ${order.orderNumber} has shipped`, text, html });
}

export function sendDeliveredEmail({ to, name, order }) {
  const text = `Hello ${name},\n\nYour order ${order.orderNumber} has been delivered. We hope you love your jewellery!\n\nIf anything is not right, simply reply to this email or message us on WhatsApp.\n\nWith grace,\nAMBARANI`;
  const html = wrap(
    name,
    `<p>Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been delivered. We hope you love your jewellery!</p><p>If anything is not right, simply reply to this email or message us on WhatsApp.</p>`
  );
  return sendEmail({ to, subject: `Your AMBARANI order ${order.orderNumber} was delivered`, text, html });
}

export function sendCancelledEmail({ to, name, order, refundStarted }) {
  const refundText = refundStarted
    ? `A full refund of ${inr(order.total)} has been started. It usually reaches your account within a few working days, depending on your bank.`
    : `We will refund ${inr(order.total)} to you manually and email you once it is done.`;
  const text = `Hello ${name},\n\nYour order ${order.orderNumber} has been cancelled.\n\n${refundText}\n\nWith grace,\nAMBARANI`;
  const html = wrap(
    name,
    `<p>Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been cancelled.</p><p>${escapeHtml(refundText)}</p>`
  );
  return sendEmail({ to, subject: `Your AMBARANI order ${order.orderNumber} was cancelled`, text, html });
}

export function sendRefundEmail({ to, name, order }) {
  const text = `Hello ${name},\n\nA full refund of ${inr(order.total)} for order ${order.orderNumber} has been started. It usually reaches your account within a few working days, depending on your bank.\n\nWith grace,\nAMBARANI`;
  const html = wrap(
    name,
    `<p>A full refund of <strong>${inr(order.total)}</strong> for order <strong>${escapeHtml(order.orderNumber)}</strong> has been started. It usually reaches your account within a few working days, depending on your bank.</p>`
  );
  return sendEmail({ to, subject: `Refund started for order ${order.orderNumber}`, text, html });
}

// Tells YOU a new paid order has arrived
export function sendNewOrderAlertEmail({ order, customer }) {
  if (!env.ORDER_NOTIFY_EMAIL) return Promise.resolve();
  const a = order.shippingAddress;
  const items = order.items.map((i) => `${i.name} x ${i.quantity} (${inr(i.price * i.quantity)})`);
  const adminUrl = `${env.CLIENT_URLS[0]}/admin/orders`;

  const text = [
    `New paid order ${order.orderNumber}: ${inr(order.total)}`,
    "",
    `Customer: ${customer.name}, ${a.phone}`,
    ...items,
    "",
    `Deliver to: ${a.fullName}, ${a.line1}${a.line2 ? `, ${a.line2}` : ""}, ${a.city}, ${a.state} ${a.pincode}`,
    "",
    `Manage it: ${adminUrl}`,
  ].join("\n");
  const html = `<p><strong>New paid order ${escapeHtml(order.orderNumber)}: ${inr(order.total)}</strong></p><p>Customer: ${escapeHtml(customer.name)}, ${escapeHtml(a.phone)}</p><p>${items.map(escapeHtml).join("<br>")}</p><p>Deliver to: ${escapeHtml(a.fullName)}, ${escapeHtml(a.line1)}${a.line2 ? `, ${escapeHtml(a.line2)}` : ""}, ${escapeHtml(a.city)}, ${escapeHtml(a.state)} ${escapeHtml(a.pincode)}</p><p><a href="${adminUrl}">Open the orders page</a></p>`;

  return sendEmail({ to: env.ORDER_NOTIFY_EMAIL, subject: `New order ${order.orderNumber} (${inr(order.total)})`, text, html });
}
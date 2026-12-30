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
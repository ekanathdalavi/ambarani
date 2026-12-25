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
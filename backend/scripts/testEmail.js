import { env } from "../config/env.js";
import { sendTestEmail } from "../services/emailService.js";

const to = process.argv[2];
if (!to) {
  console.log("Usage: node scripts/testEmail.js you@example.com");
  process.exit(1);
}

console.log(
  env.SMTP_HOST
    ? `Sending through ${env.SMTP_HOST}...`
    : "SMTP_HOST is not set, so the email will only be printed here."
);

try {
  await sendTestEmail(to);
  console.log("Done. Check the inbox (and the spam folder).");
} catch (err) {
  console.error("Failed:", err.message);
  process.exitCode = 1;
}
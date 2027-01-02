import { cloudinaryReady } from "../config/cloudinary.js";
import { env } from "../config/env.js";
import { razorpayMode, razorpayReady } from "../config/razorpay.js";
import Order from "../models/Order.js";
import Page from "../models/Page.js";
import { getSettings, pickBusiness } from "./settingsService.js";

const POLICIES = ["shipping-policy", "return-policy", "privacy-policy", "terms"];

export async function launchChecklist() {
  const [settings, pages, demoOrders] = await Promise.all([
    getSettings(),
    Page.find({ isPublished: true }).select("slug").lean(),
    Order.countDocuments({ orderNumber: /^DEMO-/ }),
  ]);
  const b = pickBusiness(settings);
  const published = new Set(pages.map((p) => p.slug));
  const policyCount = POLICIES.filter((s) => published.has(s)).length;

  return [
    {
      id: "business",
      label: "Business name and address added",
      done: Boolean(b.legalName && b.addressLine1 && b.city && b.state && b.pincode),
      to: "/admin/settings",
    },
    {
      id: "grievance",
      label: "Grievance officer details added",
      done: Boolean(b.grievanceName && b.grievanceEmail),
      to: "/admin/settings",
    },
    { id: "policies", label: `Policy pages published (${policyCount} of 4)`, done: policyCount === 4, to: "/admin/pages" },
    { id: "about", label: "About Us page published", done: published.has("about"), to: "/admin/pages/about" },
    {
      id: "payments",
      label: !razorpayReady
        ? "Razorpay keys are not set"
        : razorpayMode === "live"
          ? "Razorpay is in live mode"
          : "Razorpay is in TEST mode (no real money)",
      done: razorpayReady && razorpayMode === "live",
      detail: razorpayMode === "test" ? "Use your live keys on the hosting dashboard when you launch." : undefined,
    },
    { id: "email", label: "Email sending is set up", done: Boolean(env.SMTP_HOST) },
    { id: "alerts", label: "New-order alert email is set", done: Boolean(env.ORDER_NOTIFY_EMAIL) },
    { id: "media", label: "Photo and video storage is connected", done: cloudinaryReady },
    {
      id: "demo",
      label: demoOrders ? `Demo orders still present (${demoOrders})` : "No demo orders",
      done: demoOrders === 0,
      detail: demoOrders ? "Remove them with: npm run demo:remove" : undefined,
    },
  ];
}
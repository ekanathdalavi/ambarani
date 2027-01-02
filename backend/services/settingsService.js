import Setting from "../models/Setting.js";

export const BUSINESS_KEYS = [
  "legalName",
  "addressLine1",
  "addressLine2",
  "city",
  "state",
  "pincode",
  "gstin",
  "grievanceName",
  "grievanceEmail",
  "grievancePhone",
];

export const pickBusiness = (settings) =>
  Object.fromEntries(BUSINESS_KEYS.map((key) => [key, settings?.business?.[key] ?? ""]));

export async function getSettings() {
  let settings = await Setting.findOne({ key: "store" }).lean();
  if (!settings) {
    try {
      settings = (await Setting.create({})).toObject();
    } catch {
      settings = await Setting.findOne({ key: "store" }).lean(); // another request created it first
    }
  }
  return settings;
}

// What any visitor may see: the business details that the law expects a shop to display
export async function publicStoreInfo() {
  return { business: pickBusiness(await getSettings()) };
}

// `business` is raw input. Only known keys are read, and an empty string clears a field.
export async function updateSettings(data, business) {
  const doc = (await Setting.findOne({ key: "store" })) ?? new Setting();
  const { freeShippingThreshold, ...rest } = data;
  doc.set(rest);

  if (freeShippingThreshold === null) doc.freeShippingThreshold = undefined;
  else if (freeShippingThreshold !== undefined) doc.freeShippingThreshold = freeShippingThreshold;

  if (business) {
    for (const key of BUSINESS_KEYS) {
      if (typeof business[key] === "string") doc.set(`business.${key}`, business[key].trim() || undefined);
    }
  }
  await doc.save();
  return doc.toObject();
}

// `amount` is the order value after any coupon
export function computeShipping(amount, settings) {
  if (amount <= 0) return 0;
  const limit = settings.freeShippingThreshold;
  if (limit !== undefined && limit !== null && amount >= limit) return 0;
  return settings.shippingCharge ?? 0;
}

export function availableMethods(settings) {
  const methods = [{ id: "online", label: "Pay online", description: "UPI, cards, net banking and wallets", fee: 0 }];
  if (settings.codEnabled) {
    methods.push({
      id: "cod",
      label: "Cash on delivery",
      description: settings.codFee ? `Extra ₹${settings.codFee} handling fee` : "Pay when your order arrives",
      fee: settings.codFee ?? 0,
    });
  }
  return methods;
}
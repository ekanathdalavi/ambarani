export const WHATSAPP_NUMBER = "919113216171";
export const WHATSAPP_DISPLAY = "+91 91132 16171";
export const INSTAGRAM_URL = "https://www.instagram.com/ambarani_official";
export const INSTAGRAM_HANDLE = "@ambarani_official";

export const whatsappLink = (
  text = "Hello AMBARANI, I would like to enquire about your jewellery."
) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

export const EMAIL = "ambarani.jewellery@gmail.com";
export const emailLink = (subject = "") =>
  `mailto:${EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;

// A WhatsApp chat with a specific Indian mobile number (10 digits)
export const whatsappLinkFor = (phone, text = "") =>
  `https://wa.me/91${String(phone).replace(/\D/g, "").slice(-10)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
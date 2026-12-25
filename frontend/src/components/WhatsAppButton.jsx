import { MessageCircle } from "lucide-react";
import { whatsappLink } from "../utils/constants";

export default function WhatsAppButton({ raised = false }) {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with AMBARANI on WhatsApp"
      className={`fixed right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-110 ${
        raised ? "bottom-24 md:bottom-5" : "bottom-5"
      }`}
    >
      <MessageCircle size={28} />
    </a>
  );
}
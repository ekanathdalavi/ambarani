import { Copy, Mail, MessageCircle } from "lucide-react";
import Container from "../../components/Container";
import InstagramIcon from "../../components/InstagramIcon";
import SectionHeading from "../../components/SectionHeading";
import { useToast } from "../../context/ToastContext";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import {
  EMAIL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
  emailLink,
  whatsappLink,
} from "../../utils/constants";
import StoreAddress from "../../components/StoreAddress";

const card = "flex flex-col rounded-lg border border-gold/40 bg-white p-6";

export default function Contact() {
  useDocumentTitle("Contact Us");
  const toast = useToast();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      toast.success("Email address copied");
    } catch {
      toast.error("Could not copy. Please select the address and copy it.");
    }
  };

  return (
    <Container className="py-8 md:py-12">
      <SectionHeading
        eyebrow="Get in touch"
        title="Contact Us"
        subtitle="Questions about a design, an order or a custom requirement? We would love to hear from you."
      />

      <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-3">
        <section className={card}>
          <Mail className="text-gold-dark" size={28} />
          <h2 className="mt-3 text-xl font-semibold text-maroon">Email us</h2>
          <a
            href={emailLink("Enquiry from the AMBARANI website")}
            className="mt-2 break-all text-base font-medium text-maroon underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-dark"
          >
            {EMAIL}
          </a>
          <p className="mt-2 text-xs text-charcoal/60">Opens your email app.</p>
          <button
            type="button"
            onClick={copyEmail}
            className="mt-4 inline-flex min-h-11 items-center gap-2 self-start text-sm text-maroon underline"
          >
            <Copy size={15} /> Copy address
          </button>
        </section>

        <section className={card}>
          <MessageCircle className="text-gold-dark" size={28} />
          <h2 className="mt-3 text-xl font-semibold text-maroon">WhatsApp</h2>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noreferrer"
            className="mt-2 text-base font-medium text-maroon underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-dark"
          >
            {WHATSAPP_DISPLAY}
          </a>
          <p className="mt-2 text-xs text-charcoal/60">Chat with us about any piece.</p>
        </section>

        <section className={card}>
          <InstagramIcon size={28} className="text-gold-dark" />
          <h2 className="mt-3 text-xl font-semibold text-maroon">Instagram</h2>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            className="mt-2 break-all text-base font-medium text-maroon underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-dark"
          >
            {INSTAGRAM_HANDLE}
          </a>
          <p className="mt-2 text-xs text-charcoal/60">See our latest designs.</p>
        </section>
      </div>

      <div className="mx-auto mt-5 max-w-5xl">
        <StoreAddress variant="card" />
      </div>
    </Container>
  );
}
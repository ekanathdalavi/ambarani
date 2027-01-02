import { Link } from "react-router-dom";
import { Phone } from "lucide-react";
import logo from "../assets/ambarani-logo.png";
import Container from "./Container";
import InstagramIcon from "./InstagramIcon";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
  whatsappLink,
} from "../utils/constants";
import StoreAddress from "./StoreAddress";

const shopLinks = [
  { to: "/shop", label: "All Jewellery" },
  { to: "/events", label: "Events" },
  { to: "/collections", label: "Collections" },
  { to: "/shop?category=bridal-jewellery", label: "Bridal Jewellery" },
  { to: "/shop?category=traditional-jewellery", label: "Traditional Jewellery" },
];

const helpLinks = [
  { to: "/faq", label: "FAQ" },
  { to: "/shipping-policy", label: "Shipping Policy" },
  { to: "/return-policy", label: "Return & Refund Policy" },
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms & Conditions" },
];

export default function Footer() {
  return (
    <footer className="bg-maroon-dark text-cream/80">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <img src={logo} alt="AMBARANI" className="h-16 w-auto" />
          <p className="mt-4 text-sm leading-relaxed">
            Traditional temple, pearl and antique jewellery, designed with heritage and grace.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-lg text-gold">Shop</h3>
          <ul className="space-y-2 text-sm">
            {shopLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-gold">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg text-gold">Help</h3>
          <ul className="space-y-2 text-sm">
            {helpLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-gold">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg text-gold">Connect</h3>
          <ul className="space-y-3 text-sm">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-gold">
                <Phone size={16} /> {WHATSAPP_DISPLAY}
              </a>
            </li>
            <li>
              <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-gold">
                <InstagramIcon size={16} /> {INSTAGRAM_HANDLE}
              </a>
            </li>
          </ul>

          {/* Store Address */}
          <div className="mt-4">
            <StoreAddress variant="footer" />
          </div>
        </div>
      </Container>

      <div className="border-t border-cream/10 py-5 text-center text-xs text-cream/60">
        © {new Date().getFullYear()} AMBARANI – Heritage of Grace. All rights reserved.
      </div>
    </footer>
  );
}
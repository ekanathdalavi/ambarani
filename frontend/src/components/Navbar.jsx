import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import logo from "../assets/ambarani-logo.png";
import Container from "./Container";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { WHATSAPP_DISPLAY, whatsappLink } from "../utils/constants";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
  { to: "/collections", label: "Collections" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
];

function Badge({ count }) {
  if (!count) return null;
  return (
    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-maroon-dark">
      {count}
    </span>
  );
}

function SearchBar({ onDone }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    const term = query.trim();
    if (!term) return;
    navigate(`/shop?search=${encodeURIComponent(term)}`);
    setQuery("");
    onDone?.();
  };

  return (
    <form onSubmit={submit} role="search" className="relative">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search jewellery..."
        className="w-full rounded-full bg-cream/95 py-2 pl-4 pr-10 text-sm text-charcoal placeholder:text-charcoal/50 focus:outline-none focus:ring-2 focus:ring-gold"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-maroon"
      >
        <Search size={16} />
      </button>
    </form>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { count: cartCount } = useCart();
  const { count: wishCount } = useWishlist();
  const { user } = useAuth();

  const linkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors hover:text-gold ${isActive ? "text-gold" : "text-cream"}`;

  return (
    <header className="sticky top-0 z-40 bg-maroon text-cream shadow-md">
      <div className="bg-maroon-dark py-1.5 text-center text-xs text-cream/80">
        Order on WhatsApp:{" "}
        <a href={whatsappLink()} target="_blank" rel="noreferrer" className="text-gold hover:underline">
          {WHATSAPP_DISPLAY}
        </a>
      </div>

      <Container className="flex items-center gap-4 py-2">
        <button
          className="lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link to="/" className="shrink-0">
          <img src={logo} alt="AMBARANI – Heritage of Grace" className="h-14 w-auto" />
        </Link>

        <nav className="ml-6 hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-5">
          <div className="hidden w-64 md:block">
            <SearchBar />
          </div>
          <Link
            to={user ? "/account" : "/login"}
            aria-label={user ? "My account" : "Login or register"}
            className="flex items-center gap-2 hover:text-gold"
        >
            <User size={22} />
           {user && <span className="hidden text-sm xl:inline">{user.name.split(" ")[0]}</span>}
          </Link>
          <Link to="/wishlist" aria-label="Wishlist" className="relative hover:text-gold">
            <Heart size={22} />
            <Badge count={wishCount} />
          </Link>
          <Link to="/cart" aria-label="Shopping cart" className="relative hover:text-gold">
            <ShoppingBag size={22} />
            <Badge count={cartCount} />
          </Link>
        </div>
      </Container>

      {open && (
        <div className="border-t border-cream/10 lg:hidden">
          <Container className="space-y-4 py-4">
            <SearchBar onDone={() => setOpen(false)} />
            <nav className="flex flex-col gap-3">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>
          </Container>
        </div>
      )}
    </header>
  );
}
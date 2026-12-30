import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import logo from "../assets/ambarani-logo.png";
import Container from "./Container";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { WHATSAPP_DISPLAY, whatsappLink } from "../utils/constants";
import { NAV_CATEGORIES, PRICE_RANGES, categoryLink, priceLink } from "../utils/navigation";

function Badge({ count }) {
  if (!count) return null;
  return (
    <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-maroon-dark">
      {count}
    </span>
  );
}

function SearchBar({ autoFocus = false }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    const term = query.trim();
    if (!term) return;
    navigate(`/shop?search=${encodeURIComponent(term)}`);
    setQuery("");
  };

  return (
    <form onSubmit={submit} role="search" className="relative">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search jewellery..."
        autoFocus={autoFocus}
        maxLength={100}
        aria-label="Search jewellery"
        className="min-h-11 w-full rounded-full bg-cream/95 py-2 pl-4 pr-11 text-sm text-charcoal placeholder:text-charcoal/50 focus:outline-none focus:ring-2 focus:ring-gold"
      />
      <button type="submit" aria-label="Search" className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-maroon">
        <Search size={17} />
      </button>
    </form>
  );
}

// ---------- Desktop ----------
function DesktopDropdown({ id, label, active, openId, setOpenId, children }) {
  const ref = useRef(null);
  const closeTimer = useRef(null);
  const lastPointer = useRef("mouse");
  const open = openId === id;

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpenId(null);
    };
    const onKey = (e) => e.key === "Escape" && setOpenId(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpenId]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const show = () => {
    clearTimeout(closeTimer.current);
    setOpenId(id);
  };
  // Closes only if this dropdown is still the open one, so moving to the next menu never closes it
  const hideSoon = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenId((current) => (current === id ? null : current)), 150);
  };

  const onClick = (e) => {
    // A mouse click right after hovering would close it again, so a mouse click keeps it open.
    // Keyboard presses (detail 0) and touch taps toggle.
    if (e.detail !== 0 && lastPointer.current === "mouse") show();
    else setOpenId((current) => (current === id ? null : id));
  };

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={(e) => e.pointerType === "mouse" && show()}
      onPointerLeave={(e) => e.pointerType === "mouse" && hideSoon()}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpenId((current) => (current === id ? null : current));
        }
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onPointerDown={(e) => {
          lastPointer.current = e.pointerType;
        }}
        onClick={onClick}
        className={`flex min-h-11 items-center gap-1 text-sm tracking-wide transition-colors hover:text-gold ${
          active || open ? "text-gold" : "text-cream"
        }`}
      >
        {label}
        <ChevronDown size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        className={`absolute left-0 top-full z-50 w-64 pt-2 transition-[opacity,translate,visibility] duration-200 ${
          open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="rounded-lg border border-gold/50 bg-ivory p-2 shadow-xl shadow-black/25">{children}</div>
      </div>
    </div>
  );
}

function MenuLink({ to, active = false, children }) {
  return (
    <Link
      to={to}
      className={`block rounded px-4 py-2.5 text-sm transition-colors hover:bg-cream hover:text-maroon ${
        active ? "bg-cream font-medium text-maroon" : "text-charcoal"
      }`}
    >
      {children}
    </Link>
  );
}

// ---------- Mobile ----------
function MobileSection({ label, active, open, onToggle, children }) {
  return (
    <div className="border-b border-cream/10">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={`flex min-h-12 w-full items-center justify-between py-3 text-left text-base ${active ? "text-gold" : ""}`}
      >
        {label}
        <ChevronDown size={20} className={`transition-transform duration-300 ${open ? "rotate-180 text-gold" : ""}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className={`overflow-hidden transition-[visibility] duration-300 ${open ? "visible" : "invisible"}`}>
          <ul className="pb-3 pl-2">{children}</ul>
        </div>
      </div>
    </div>
  );
}

function MobileLink({ to, active = false, children }) {
  return (
    <li>
      <Link
        to={to}
        className={`flex min-h-11 items-center rounded px-3 text-[15px] transition-colors hover:text-gold ${
          active ? "font-medium text-gold" : "text-cream/85"
        }`}
      >
        {children}
      </Link>
    </li>
  );
}

const topLinkClass = ({ isActive }) =>
  `flex min-h-11 items-center text-sm tracking-wide transition-colors hover:text-gold ${isActive ? "text-gold" : "text-cream"}`;
const mobileTopLinkClass = ({ isActive }) =>
  `flex min-h-12 items-center border-b border-cream/10 py-3 text-base ${isActive ? "text-gold" : ""}`;

export default function Navbar() {
  const location = useLocation();
  const { user } = useAuth();
  const { count: cartCount } = useCart();
  const { count: wishCount } = useWishlist();

  // Open states are tied to the current page, so any navigation (including the Back button) closes them
  const [menuState, setMenuState] = useState({ id: null, key: "" });
  const [mobileKey, setMobileKey] = useState(null);
  const [searchKey, setSearchKey] = useState(null);
  const [section, setSection] = useState(null);

  const openId = menuState.key === location.key ? menuState.id : null;
  const mobileOpen = mobileKey === location.key;
  const searchOpen = searchKey === location.key;

  const setOpenId = useCallback(
    (next) =>
      setMenuState((prev) => {
        const current = prev.key === location.key ? prev.id : null;
        return { id: typeof next === "function" ? next(current) : next, key: location.key };
      }),
    [location.key]
  );

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setMobileKey(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  // Which menu entries match the page being viewed
  const params = new URLSearchParams(location.search);
  const onShop = location.pathname === "/shop";
  const activeCategory = onShop ? params.get("category") || "" : "";
  const activePrice = onShop ? `${params.get("minPrice") || ""}|${params.get("maxPrice") || ""}` : "";
  const priceKey = (r) => `${r.min}|${r.max}`;
  const priceActive = PRICE_RANGES.some((r) => priceKey(r) === activePrice);

  const toggleSection = (name) => setSection((s) => (s === name ? null : name));

  return (
    <header className="sticky top-0 z-40 bg-maroon text-cream shadow-md">
      <div className="bg-maroon-dark py-1.5 text-center text-xs text-cream/80">
        Order on WhatsApp:{" "}
        <a href={whatsappLink()} target="_blank" rel="noreferrer" className="text-gold hover:underline">
          {WHATSAPP_DISPLAY}
        </a>
      </div>

      <Container className="flex items-center gap-3 py-2 sm:gap-4">
        <button
          type="button"
          className="-ml-2 flex h-11 w-11 items-center justify-center lg:hidden"
          onClick={() => setMobileKey((k) => (k === location.key ? null : location.key))}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link to="/" className="shrink-0" aria-label="AMBARANI home">
          <img src={logo} alt="AMBARANI – Heritage of Grace" className="h-14 w-auto" />
        </Link>

        <nav className="ml-4 hidden items-center gap-6 lg:flex xl:ml-8 xl:gap-8" aria-label="Main menu">
          <NavLink to="/" end className={topLinkClass}>Home</NavLink>
          <DesktopDropdown id="category" label="Shop by Category" active={Boolean(activeCategory)} openId={openId} setOpenId={setOpenId}>
            <ul>
              {NAV_CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <MenuLink to={categoryLink(c.slug)} active={activeCategory === c.slug}>{c.label}</MenuLink>
                </li>
              ))}
              <li className="mt-1 border-t border-gold/30 pt-1">
                <MenuLink to="/shop">View all jewellery</MenuLink>
              </li>
            </ul>
          </DesktopDropdown>

          <DesktopDropdown id="price" label="Shop by Price" active={priceActive} openId={openId} setOpenId={setOpenId}>
            <ul>
              {PRICE_RANGES.map((r) => (
                <li key={r.label}>
                  <MenuLink to={priceLink(r)} active={activePrice === priceKey(r)}>{r.label}</MenuLink>
                </li>
              ))}
            </ul>
          </DesktopDropdown>

          <NavLink to="/events" className={topLinkClass}>Events</NavLink>
          <NavLink to="/about" className={topLinkClass}>About Us</NavLink>
          <NavLink to="/contact" className={topLinkClass}>Contact Us</NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <div className="mr-2 hidden w-56 xl:block">
            <SearchBar />
          </div>
          <button
            type="button"
            className="hidden h-11 w-11 items-center justify-center hover:text-gold lg:flex xl:hidden"
            aria-label="Search"
            aria-expanded={searchOpen}
            onClick={() => setSearchKey((k) => (k === location.key ? null : location.key))}
          >
            <Search size={22} />
          </button>
          <Link
            to={user ? "/account" : "/login"}
            aria-label={user ? "My account" : "Login or register"}
            className="flex h-11 items-center justify-center gap-2 px-2 hover:text-gold"
          >
            <User size={22} />
            {user && <span className="hidden text-sm xl:inline">{user.name.split(" ")[0]}</span>}
          </Link>
          <Link to="/wishlist" aria-label="Wishlist" className="relative flex h-11 w-11 items-center justify-center hover:text-gold">
            <Heart size={22} />
            <Badge count={wishCount} />
          </Link>
          <Link to="/cart" aria-label="Shopping cart" className="relative flex h-11 w-11 items-center justify-center hover:text-gold">
            <ShoppingBag size={22} />
            <Badge count={cartCount} />
          </Link>
        </div>
      </Container>

      {/* Search row for laptop widths, where the full search box would not fit */}
      {searchOpen && (
        <div className="hidden border-t border-cream/10 lg:block xl:hidden">
          <Container className="py-3">
            <SearchBar autoFocus />
          </Container>
        </div>
      )}

      {/* Phone and tablet menu */}
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out lg:hidden ${mobileOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className={`overflow-hidden transition-[visibility] duration-300 ${mobileOpen ? "visible" : "invisible"}`}>
          <div className="max-h-[calc(100svh-6.5rem)] overflow-y-auto border-t border-cream/10">
            <Container className="py-4">
              <SearchBar />
              <nav className="mt-3" aria-label="Mobile menu">
                <NavLink to="/" end className={mobileTopLinkClass}>Home</NavLink>
                <MobileSection
                  label="Shop by Category"
                  active={Boolean(activeCategory)}
                  open={section === "category"}
                  onToggle={() => toggleSection("category")}
                >
                  {NAV_CATEGORIES.map((c) => (
                    <MobileLink key={c.slug} to={categoryLink(c.slug)} active={activeCategory === c.slug}>
                      {c.label}
                    </MobileLink>
                  ))}
                  <MobileLink to="/shop">View all jewellery</MobileLink>
                </MobileSection>

                <MobileSection
                  label="Shop by Price"
                  active={priceActive}
                  open={section === "price"}
                  onToggle={() => toggleSection("price")}
                >
                  {PRICE_RANGES.map((r) => (
                    <MobileLink key={r.label} to={priceLink(r)} active={activePrice === priceKey(r)}>
                      {r.label}
                    </MobileLink>
                  ))}
                </MobileSection>

                <NavLink to="/events" className={mobileTopLinkClass}>Events</NavLink>
                <NavLink to="/about" className={mobileTopLinkClass}>About Us</NavLink>
                <NavLink to="/contact" className={mobileTopLinkClass}>Contact Us</NavLink>
              </nav>
            </Container>
          </div>
        </div>
      </div>
    </header>
  );
}
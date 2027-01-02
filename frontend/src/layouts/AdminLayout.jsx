import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  ExternalLink,
  FileText,
  Gem,
  Layers,
  LayoutDashboard,
  Receipt,
  Settings as SettingsIcon,
  Tags,
  Ticket,
  UserCog,
  Users,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import logo from "../assets/ambarani-logo.png";
import Button from "../components/Button";
import Container from "../components/Container";
import { useAuth } from "../context/AuthContext";
import { getOrderSummary } from "../services/adminService";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: Receipt, badge: true },
  { to: "/admin/products", label: "Products", icon: Gem },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/collections", label: "Collections", icon: Layers },
  { to: "/admin/events", label: "Events", icon: CalendarDays },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/pages", label: "Pages", icon: FileText },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
  { to: "/admin/profile", label: "My profile", icon: UserCog },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [counts, setCounts] = useState(null);

  // Checks for new orders every minute while the admin is open
  useEffect(() => {
    let active = true;
    const load = () =>
      getOrderSummary()
        .then((s) => active && setCounts(s))
        .catch(() => {});
    load();
    const timer = setInterval(load, 60000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-ivory">
      <header className="bg-maroon text-cream">
        <Container className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <img src={logo} alt="AMBARANI" className="h-12 w-auto" />
            <span className="rounded-full border border-gold px-3 py-0.5 text-xs uppercase tracking-widest text-gold">Admin</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <a href="/" target="_blank" rel="noreferrer" className="hidden items-center gap-1 hover:text-gold sm:inline-flex">
              View shop <ExternalLink size={14} />
            </a>
            <span className="hidden md:inline">{user.name}</span>
            <Button variant="gold" onClick={handleLogout} className="px-4 py-1.5">Log Out</Button>
          </div>
        </Container>
      </header>

      <Container className="grid gap-6 py-6 lg:grid-cols-[210px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible" aria-label="Admin menu">
          {links.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm transition ${
                  isActive ? "bg-maroon text-cream" : "text-maroon hover:bg-cream"
                }`
              }
            >
              <Icon size={18} /> {label}
              {badge && counts?.new > 0 && (
                <span className="ml-auto rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold text-maroon-dark">{counts.new}</span>
              )}
              {badge && counts?.attention > 0 && (
                <span className="rounded-full bg-red-700 px-2 py-0.5 text-[11px] font-semibold text-white" title="Needs attention">!</span>
              )}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0">
          <Outlet />
        </main>
      </Container>
    </div>
  );
}
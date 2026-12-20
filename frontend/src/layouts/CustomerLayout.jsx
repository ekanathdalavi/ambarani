import { Link, NavLink, Outlet } from "react-router-dom";
import logo from "../assets/ambarani-logo.png";
import Container from "../components/Container";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
];

export default function CustomerLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-maroon text-cream">
        <Container className="flex items-center justify-between py-3">
          <Link to="/">
            <img src={logo} alt="AMBARANI – Heritage of Grace" className="h-14 w-auto" />
          </Link>
          <nav className="flex gap-6 text-sm">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  isActive ? "text-gold" : "transition hover:text-gold"
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </Container>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-maroon-dark py-6 text-center text-sm text-cream/70">
        © {new Date().getFullYear()} AMBARANI. All rights reserved.
      </footer>
    </div>
  );
}
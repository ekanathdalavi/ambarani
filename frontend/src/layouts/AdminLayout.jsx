import { Outlet, useNavigate } from "react-router-dom";
import logo from "../assets/ambarani-logo.png";
import Button from "../components/Button";
import Container from "../components/Container";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
            <span className="rounded-full border border-gold px-3 py-0.5 text-xs uppercase tracking-widest text-gold">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden sm:inline">{user.name}</span>
            <Button variant="gold" onClick={handleLogout} className="px-4 py-1.5">Log Out</Button>
          </div>
        </Container>
      </header>
      <main><Outlet /></main>
    </div>
  );
}
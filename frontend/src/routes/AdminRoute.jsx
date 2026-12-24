import { Outlet } from "react-router-dom";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";
import NotFound from "../pages/customer/NotFound";

export default function AdminRoute() {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;
  if (user?.role !== "admin") return <NotFound />;
  return <Outlet />;
}
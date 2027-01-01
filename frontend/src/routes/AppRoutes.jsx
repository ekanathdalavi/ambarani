
import { Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";
import CustomerLayout from "../layouts/CustomerLayout";
import AdminCategories from "../pages/admin/AdminCategories";
import AdminCollections from "../pages/admin/AdminCollections";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminEvents from "../pages/admin/AdminEvents";
import AdminLogin from "../pages/admin/AdminLogin";
import AdminProductForm from "../pages/admin/AdminProductForm";
import AdminProducts from "../pages/admin/AdminProducts";
import Account from "../pages/customer/Account";
import Cart from "../pages/customer/Cart";
import Checkout from "../pages/customer/Checkout";
import CollectionsPage from "../pages/customer/Collections";
import ComingSoon from "../pages/customer/ComingSoon";
import Contact from "../pages/customer/Contact";
import Events from "../pages/customer/Events";
import ForgotPassword from "../pages/customer/ForgotPassword";
import Home from "../pages/customer/Home";
import Login from "../pages/customer/Login";
import NotFound from "../pages/customer/NotFound";
import OrderConfirmation from "../pages/customer/OrderConfirmation";
import ProductDetails from "../pages/customer/ProductDetails";
import Register from "../pages/customer/Register";
import ResetPassword from "../pages/customer/ResetPassword";
import Shop from "../pages/customer/Shop";
import Wishlist from "../pages/customer/Wishlist";
import AdminRoute from "./AdminRoute";
import ProtectedRoute from "./ProtectedRoute";
import AdminOrderDetail from "../pages/admin/AdminOrderDetail";
import AdminOrders from "../pages/admin/AdminOrders";
import OrderDetails from "../pages/customer/OrderDetails";
import Orders from "../pages/customer/Orders";
import AdminCustomerDetail from "../pages/admin/AdminCustomerDetail";
import AdminCustomers from "../pages/admin/AdminCustomers";
import AdminReports from "../pages/admin/AdminReports";

// Pages we will build in later phases
const comingSoon = [
  ["/about", "About Us"],
  ["/faq", "FAQ"],
  ["/shipping-policy", "Shipping Policy"],
  ["/return-policy", "Return & Refund Policy"],
  ["/privacy-policy", "Privacy Policy"],
  ["/terms", "Terms & Conditions"],
];

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:slug" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />

        <Route path="/events" element={<Events />} />
        <Route path="/collections" element={<CollectionsPage />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Protected customer routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/account" element={<Account />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route
            path="/order-confirmation/:id"
            element={<OrderConfirmation />}
          />
        </Route>

        {comingSoon.map(([path, title]) => (
          <Route
            key={path}
            path={path}
            element={<ComingSoon title={title} />}
          />
        ))}

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin area: separate layout, never linked from the customer site */}
      <Route path="/admin/login" element={<AdminLogin />} />

      <Route path="/admin" element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductForm />} />
          <Route path="products/:id/edit" element={<AdminProductForm />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="collections" element={<AdminCollections />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="customers/:id" element={<AdminCustomerDetail />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>
      </Route>
    </Routes>
  );
}

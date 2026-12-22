import { Route, Routes } from "react-router-dom";
import CustomerLayout from "../layouts/CustomerLayout";
import Home from "../pages/customer/Home";
import Shop from "../pages/customer/Shop";
import NotFound from "../pages/customer/NotFound";
import ComingSoon from "../pages/customer/ComingSoon";
import ProductDetails from "../pages/customer/ProductDetails";

// Pages we will build in later phases
const comingSoon = [
  ["/collections", "Collections"],
  ["/about", "About Us"],
  ["/contact", "Contact Us"],
  ["/cart", "Shopping Cart"],
  ["/wishlist", "Wishlist"],
  ["/login", "Login & Registration"],
  ["/checkout", "Checkout"],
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
        {comingSoon.map(([path, title]) => (
          <Route key={path} path={path} element={<ComingSoon title={title} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/Button";
import Loader from "../../components/Loader";
import * as admin from "../../services/adminService";

function Stat({ label, value, to, tone = "" }) {
  return (
    <Link to={to} className={`rounded-lg border bg-white p-5 transition hover:shadow-md ${tone || "border-gold/40"}`}>
      <p className="text-sm text-charcoal/60">{label}</p>
      <p className="mt-1 text-4xl font-semibold text-maroon">{value}</p>
    </Link>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      admin.listProducts({ limit: 1 }),
      admin.listProducts({ limit: 1, status: "out_of_stock" }),
      admin.listCategories(),
      admin.listCollections(),
      admin.getOrderSummary(),
    ])
      .then(([all, out, categories, collections, summary]) => {
        setStats({
          products: all.pagination.total,
          outOfStock: out.pagination.total,
          categories: categories.length,
          collections: collections.length,
        });
        setOrders(summary);
      })
      .catch((err) => setError(err.userMessage));
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-maroon">Dashboard</h1>
        <Button to="/admin/products/new">Add Product</Button>
      </div>

      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!stats && !error && <Loader />}

      {orders && (
        <>
          <h2 className="mt-6 text-xl font-semibold text-maroon">Orders</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="New orders to process" value={orders.new} to="/admin/orders?status=confirmed" />
            <Stat label="Being prepared" value={orders.processing} to="/admin/orders?status=processing" />
            <Stat label="Shipped" value={orders.shipped} to="/admin/orders?status=shipped" />
            <Stat
              label="Needs attention"
              value={orders.attention}
              to="/admin/orders?attention=true"
              tone={orders.attention > 0 ? "border-red-400 bg-red-50" : ""}
            />
          </div>
        </>
      )}

      {stats && (
        <>
          <h2 className="mt-8 text-xl font-semibold text-maroon">Catalogue</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Products" value={stats.products} to="/admin/products" />
            <Stat label="Out of stock" value={stats.outOfStock} to="/admin/products" />
            <Stat label="Categories" value={stats.categories} to="/admin/categories" />
            <Stat label="Collections" value={stats.collections} to="/admin/collections" />
          </div>
        </>
      )}

      <p className="mt-8 text-sm text-charcoal/60">Revenue charts, customers, coupons and reports arrive in the next phase.</p>
    </div>
  );
}
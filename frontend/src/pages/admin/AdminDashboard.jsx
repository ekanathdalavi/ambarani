import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/Button";
import Loader from "../../components/Loader";
import * as admin from "../../services/adminService";

function Stat({ label, value, to }) {
  return (
    <Link to={to} className="rounded-lg border border-gold/40 bg-white p-5 transition hover:shadow-md">
      <p className="text-sm text-charcoal/60">{label}</p>
      <p className="mt-1 text-4xl font-semibold text-maroon">{value}</p>
    </Link>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      admin.listProducts({ limit: 1 }),
      admin.listProducts({ limit: 1, status: "out_of_stock" }),
      admin.listCategories(),
      admin.listCollections(),
    ])
      .then(([all, out, categories, collections]) =>
        setStats({
          products: all.pagination.total,
          outOfStock: out.pagination.total,
          categories: categories.length,
          collections: collections.length,
        })
      )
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

      {stats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Products" value={stats.products} to="/admin/products" />
          <Stat label="Out of stock" value={stats.outOfStock} to="/admin/products" />
          <Stat label="Categories" value={stats.categories} to="/admin/categories" />
          <Stat label="Collections" value={stats.collections} to="/admin/collections" />
        </div>
      )}

      <p className="mt-8 text-sm text-charcoal/60">
        Orders, customers, coupons and sales reports arrive in the next phases.
      </p>
    </div>
  );
}
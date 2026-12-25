import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Plus } from "lucide-react";
import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import Loader from "../../components/Loader";
import Pager from "../../components/admin/Pager";
import * as admin from "../../services/adminService";
import { formatPrice } from "../../utils/format";
import { optimizedImage } from "../../utils/media";

const STATUS = {
  available: ["Available", "bg-green-100 text-green-800"],
  out_of_stock: ["Out of stock", "bg-red-100 text-red-800"],
  discontinued: ["Discontinued", "bg-gray-200 text-gray-700"],
  hidden: ["Hidden", "bg-amber-100 text-amber-800"],
};

const selectClass =
  "rounded-lg border border-maroon/30 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold";

export default function AdminProducts() {
  const location = useLocation();
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: "", category: "", status: "", tab: "active" });
  const [debounced, setDebounced] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [target, setTarget] = useState(null); // { product, action }
  const [working, setWorking] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    admin.listCategories().then(setCategories).catch(() => {});
  }, []);

  // Wait until typing pauses before searching
  useEffect(() => {
    const t = setTimeout(() => {
      setDebounced(filters.search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [filters.search]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    admin
      .listProducts({
        search: debounced,
        category: filters.category,
        status: filters.status,
        deleted: filters.tab === "removed",
        page,
        limit: 12,
      })
      .then((d) => {
        if (!ignore) {
          setData(d);
          setError("");
        }
      })
      .catch((err) => !ignore && setError(err.userMessage))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [debounced, filters.category, filters.status, filters.tab, page, reloadKey]);

  const setFilter = (name, value) => {
    setFilters((f) => ({ ...f, [name]: value }));
    if (name !== "search") setPage(1);
  };

  const runAction = async () => {
    setWorking(true);
    try {
      if (target.action === "remove") {
        await admin.removeProduct(target.product._id);
        setNotice(`"${target.product.name}" was removed from the shop`);
      } else {
        await admin.restoreProduct(target.product._id);
        setNotice(`"${target.product.name}" was restored`);
      }
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.userMessage);
    } finally {
      setWorking(false);
      setTarget(null);
    }
  };

  const removedTab = filters.tab === "removed";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-maroon">Products</h1>
        <Button to="/admin/products/new"><Plus size={16} /> Add Product</Button>
      </div>

      <div className="mt-5 flex gap-2 text-sm">
        {[["active", "In the shop"], ["removed", "Removed"]].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter("tab", value)}
            className={`rounded-full px-4 py-1.5 ${filters.tab === value ? "bg-maroon text-cream" : "border border-maroon/30 text-maroon"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          value={filters.search}
          onChange={(e) => setFilter("search", e.target.value)}
          placeholder="Search by name or material..."
          className={`${selectClass} min-w-[220px] flex-1`}
        />
        <select value={filters.category} onChange={(e) => setFilter("category", e.target.value)} className={selectClass} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select value={filters.status} onChange={(e) => setFilter("status", e.target.value)} className={selectClass} aria-label="Filter by status">
          <option value="">All statuses</option>
          {Object.entries(STATUS).map(([value, [label]]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      {notice && <p className="mt-4 rounded bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading && !data ? (
        <Loader />
      ) : (
        <div className={`mt-5 overflow-x-auto rounded-lg border border-gold/40 bg-white ${loading ? "opacity-60" : ""}`}>
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-cream/60 text-maroon">
              <tr>
                <th className="p-3 font-medium">Product</th>
                <th className="p-3 font-medium">Category</th>
                <th className="p-3 font-medium">Price</th>
                <th className="p-3 font-medium">Stock</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/20">
              {data?.products.map((p) => {
                const [statusLabel, statusClass] = STATUS[p.status] || [p.status, "bg-gray-200"];
                return (
                  <tr key={p._id}>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {p.images?.[0] ? (
                          <img src={optimizedImage(p.images[0].url, 100)} alt="" className="h-14 w-11 rounded object-cover" />
                        ) : (
                          <div className="h-14 w-11 rounded bg-cream" />
                        )}
                        <div>
                          <Link to={`/admin/products/${p._id}/edit`} className="font-medium text-maroon hover:underline">{p.name}</Link>
                          <p className="text-xs text-charcoal/50">{p.images?.length || 0} photo(s), {p.videos?.length || 0} video(s)</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">{p.category?.name || "-"}</td>
                    <td className="p-3">
                      {formatPrice(p.price)}
                      {p.mrp > p.price && <span className="ml-1 text-xs text-charcoal/50 line-through">{formatPrice(p.mrp)}</span>}
                    </td>
                    <td className="p-3">{p.stock}</td>
                    <td className="p-3"><span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusClass}`}>{statusLabel}</span></td>
                    <td className="space-x-3 p-3 text-right">
                      {removedTab ? (
                        <button type="button" onClick={() => setTarget({ product: p, action: "restore" })} className="text-maroon underline">Restore</button>
                      ) : (
                        <>
                          <Link to={`/admin/products/${p._id}/edit`} className="text-maroon underline">Edit</Link>
                          <button type="button" onClick={() => setTarget({ product: p, action: "remove" })} className="text-red-700 underline">Remove</button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
              {data?.products.length === 0 && (
                <tr><td colSpan={6} className="p-10 text-center text-charcoal/60">No products found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Pager pagination={data?.pagination} onPage={setPage} />

      {target && (
        <ConfirmDialog
          title={target.action === "remove" ? "Remove this product?" : "Restore this product?"}
          message={
            target.action === "remove"
              ? `"${target.product.name}" will disappear from your shop. Past orders keep their details, and you can restore it later from the Removed tab.`
              : `"${target.product.name}" will appear in your shop again.`
          }
          confirmLabel={target.action === "remove" ? "Remove" : "Restore"}
          danger={target.action === "remove"}
          busy={working}
          onConfirm={runAction}
          onCancel={() => setTarget(null)}
        />
      )}
    </div>
  );
}
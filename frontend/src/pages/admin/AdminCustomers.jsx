import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Loader from "../../components/Loader";
import Pager from "../../components/admin/Pager";
import * as admin from "../../services/adminService";
import { formatPrice } from "../../utils/format";
import { formatDate } from "../../utils/orders";

const field = "rounded-lg border border-maroon/30 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold";

export default function AdminCustomers() {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") || "";
  const status = params.get("status") || "";
  const page = Math.max(1, parseInt(params.get("page"), 10) || 1);

  const [input, setInput] = useState(search);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)));
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (input.trim() === search) return undefined;
    const t = setTimeout(() => update({ search: input.trim() }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    admin
      .listCustomers({ search, status, page, limit: 20 })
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
  }, [search, status, page]);

  return (
    <div>
      <h1 className="text-3xl font-semibold text-maroon">Customers</h1>
      <p className="mt-1 text-sm text-charcoal/70">{data ? `${data.pagination.total} customer${data.pagination.total === 1 ? "" : "s"}` : " "}</p>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search name, email or phone..."
          aria-label="Search customers"
          className={`${field} min-w-[240px] flex-1`}
        />
        <select value={status} onChange={(e) => update({ status: e.target.value })} className={field} aria-label="Filter by status">
          <option value="">All customers</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading && !data ? (
        <Loader />
      ) : (
        <ul className={`mt-5 space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {data?.customers.map((c) => (
            <li key={c.id}>
              <Link to={`/admin/customers/${c.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold/40 bg-white p-4 transition hover:shadow-md">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-semibold text-maroon">
                    {c.name}
                    {!c.isActive && <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-medium text-red-800">Disabled</span>}
                  </p>
                  <p className="break-all text-xs text-charcoal/70">{c.email}{c.phone ? ` · ${c.phone}` : ""}</p>
                  <p className="text-xs text-charcoal/50">Joined {formatDate(c.joinedAt)}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-semibold">{formatPrice(c.spent)}</p>
                  <p className="text-xs text-charcoal/60">{c.orders} order{c.orders === 1 ? "" : "s"}</p>
                </div>
              </Link>
            </li>
          ))}
          {data?.customers.length === 0 && (
            <li className="rounded-lg border border-gold/30 bg-white p-10 text-center text-charcoal/60">
              {search || status ? "No customers match these filters." : "Customers will appear here when they register."}
            </li>
          )}
        </ul>
      )}

      <Pager pagination={data?.pagination} onPage={(n) => update({ page: n > 1 ? n : "" })} />
    </div>
  );
}
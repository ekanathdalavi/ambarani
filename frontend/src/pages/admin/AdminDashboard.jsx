import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/Button";
import Loader from "../../components/Loader";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import BarChart from "../../components/admin/BarChart";
import * as admin from "../../services/adminService";
import { bucketLabel, bucketTitle } from "../../utils/dateRange";
import { formatCompactINR, formatPrice } from "../../utils/format";
import { optimizedImage } from "../../utils/media";
import { formatDateTime } from "../../utils/orders";
import LaunchChecklist from "../../components/admin/LaunchChecklist";

function Stat({ label, value, hint, to, tone = "border-gold/40" }) {
  return (
    <Link to={to} className={`rounded-lg border bg-white p-5 transition hover:shadow-md ${tone}`}>
      <p className="text-sm text-charcoal/60">{label}</p>
      <p className="mt-1 text-3xl font-semibold text-maroon sm:text-4xl">{value}</p>
      {hint && <div className="mt-1 text-xs text-charcoal/60">{hint}</div>}
    </Link>
  );
}

function Change({ value }) {
  if (value === null) return <span>New this month</span>;
  const up = value >= 0;
  return (
    <span className={up ? "text-green-700" : "text-red-700"}>
      {up ? "▲" : "▼"} {Math.abs(value)}% vs same days last month
    </span>
  );
}

function Panel({ title, action, children }) {
  return (
    <section className="rounded-lg border border-gold/40 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-maroon">{title}</h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([admin.getOverview(), admin.getOrderSummary()])
      .then(([overview, summary]) => {
        setData(overview);
        setOrders(summary);
      })
      .catch((err) => setError(err.userMessage));
  }, []);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-maroon">Dashboard</h1>
        <div className="flex gap-3">
          <Button variant="outline" to="/admin/reports">Reports</Button>
          <Button to="/admin/products/new">Add Product</Button>
        </div>
      </div>

      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <LaunchChecklist />
      {!data && !error && <Loader />}

      {data && orders && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              label="Revenue this month"
              value={formatPrice(data.revenue.thisMonth)}
              hint={<Change value={data.revenue.change} />}
              to="/admin/reports"
            />
            <Stat
              label="Orders this month"
              value={data.revenue.thisMonthOrders}
              hint={`${data.revenue.allTimeOrders} orders and ${formatPrice(data.revenue.allTime)} in total`}
              to="/admin/orders"
            />
            <Stat
              label="Customers"
              value={data.customers.total}
              hint={`${data.customers.newThisMonth} new this month`}
              to="/admin/customers"
            />
            <Stat
              label="Pieces in stock"
              value={data.products.stockUnits}
              hint={`${data.products.available} available, ${data.products.outOfStock} sold out`}
              to="/admin/products"
              tone={data.products.outOfStock > 0 ? "border-amber-300" : "border-gold/40"}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="New orders to process" value={orders.new} to="/admin/orders?status=confirmed" />
            <Stat label="Being prepared" value={orders.processing} to="/admin/orders?status=processing" />
            <Stat label="Shipped" value={orders.shipped} to="/admin/orders?status=shipped" />
            <Stat
              label="Needs attention"
              value={orders.attention}
              to="/admin/orders?attention=true"
              tone={orders.attention > 0 ? "border-red-400 bg-red-50" : "border-gold/40"}
            />
          </div>

          <Panel title="Revenue, last 30 days" action={<Link to="/admin/reports" className="text-sm text-maroon underline">Full report</Link>}>
            <BarChart
              ariaLabel="Revenue for each of the last 30 days"
              formatValue={formatCompactINR}
              data={data.series.map((s) => ({
                key: s.key,
                label: bucketLabel(s.key, "day"),
                value: s.revenue,
                tooltip: `${bucketTitle(s.key, "day")}: ${formatPrice(s.revenue)} from ${s.orders} order${s.orders === 1 ? "" : "s"}`,
              }))}
              emptyText="No sales in the last 30 days yet"
            />
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Recent orders" action={<Link to="/admin/orders" className="text-sm text-maroon underline">All orders</Link>}>
              {data.recentOrders.length === 0 ? (
                <p className="text-sm text-charcoal/60">No paid orders yet.</p>
              ) : (
                <ul className="divide-y divide-gold/20">
                  {data.recentOrders.map((o) => (
                    <li key={o.id}>
                      <Link to={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3">
                        <div className="min-w-0">
                          <p className="font-medium text-maroon">{o.orderNumber}</p>
                          <p className="text-xs text-charcoal/60">{o.customer} · {formatDateTime(o.paidAt)}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <OrderStatusBadge status={o.orderStatus} />
                          <span className="text-sm font-semibold">{formatPrice(o.total)}</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Best sellers, last 30 days">
              {data.topProducts.length === 0 ? (
                <p className="text-sm text-charcoal/60">Sales will appear here once orders come in.</p>
              ) : (
                <ol className="space-y-3">
                  {data.topProducts.map((p, i) => (
                    <li key={p.productId} className="flex items-center gap-3">
                      <span className="w-5 text-center text-sm text-charcoal/50">{i + 1}</span>
                      <div className="h-14 w-11 shrink-0 overflow-hidden rounded bg-cream/40">
                        {p.image && <img src={optimizedImage(p.image, 100)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm font-medium text-maroon">{p.name}</p>
                        <p className="text-xs text-charcoal/60">{p.units} sold</p>
                      </div>
                      <span className="text-sm font-semibold">{formatPrice(p.sales)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
          </div>

          {data.lowStock.length > 0 && (
            <Panel title="Running low" action={<Link to="/admin/products" className="text-sm text-maroon underline">Manage stock</Link>}>
              <ul className="grid gap-3 sm:grid-cols-2">
                {data.lowStock.map((p) => (
                  <li key={p.id}>
                    <Link to={`/admin/products/${p.id}/edit`} className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                      <div className="h-14 w-11 shrink-0 overflow-hidden rounded bg-cream/40">
                        {p.image && <img src={optimizedImage(p.image, 100)} alt="" loading="lazy" className="h-full w-full object-cover" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-sm font-medium text-maroon">{p.name}</p>
                        <p className="text-xs text-amber-800">Only {p.stock} left</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </>
      )}
    </div>
  );
}
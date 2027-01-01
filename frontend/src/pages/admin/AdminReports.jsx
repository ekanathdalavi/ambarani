import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import Loader from "../../components/Loader";
import BarChart from "../../components/admin/BarChart";
import { useToast } from "../../context/ToastContext";
import * as admin from "../../services/adminService";
import { bucketLabel, bucketTitle, presets, rangeLabel, todayIST } from "../../utils/dateRange";
import { formatCompactINR, formatPrice } from "../../utils/format";
import { downloadFile } from "../../utils/download";
import { optimizedImage } from "../../utils/media";
import { STATUS_LABELS } from "../../utils/orders";

const input = "rounded-lg border border-maroon/30 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold";

function Card({ label, value, hint }) {
  return (
    <div className="rounded-lg border border-gold/40 bg-white p-4">
      <p className="text-xs text-charcoal/60">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-maroon">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-charcoal/60">{hint}</p>}
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <section className="rounded-lg border border-gold/40 bg-white p-5">
      <h2 className="text-xl font-semibold text-maroon">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function AdminReports() {
  const toast = useToast();
  const list = useMemo(() => presets(), []);
  const [presetId, setPresetId] = useState("30d");
  const [custom, setCustom] = useState({ from: "", to: "" });
  const [group, setGroup] = useState("");
  const [metric, setMetric] = useState("revenue");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState("");

  const range = presetId === "custom" ? custom : list.find((p) => p.id === presetId);
  const valid = Boolean(range.from && range.to && range.from <= range.to);

  useEffect(() => {
    if (!valid) return undefined;
    let ignore = false;
    setLoading(true);
    admin
      .getSalesReport({ from: range.from, to: range.to, group })
      .then((d) => {
        if (!ignore) {
          setReport(d);
          setError("");
        }
      })
      .catch((err) => !ignore && setError(err.userMessage))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [range.from, range.to, group, valid]);

  const chooseCustom = () => {
    if (presetId !== "custom") setCustom({ from: range.from, to: range.to });
    setPresetId("custom");
  };

  const exportCsv = async (type) => {
    setExporting(type);
    try {
      await downloadFile("/admin/analytics/export", { type, from: range.from, to: range.to }, `ambarani-${type}-${range.from}-to-${range.to}.csv`);
      toast.success("Download started");
    } catch (err) {
      toast.error(err.userMessage || "Could not export");
    } finally {
      setExporting("");
    }
  };

  const s = report?.summary;
  const groupLabel = { day: "day", week: "week", month: "month" }[report?.group] ?? "day";
  const totalCategorySales = report ? report.byCategory.reduce((sum, c) => sum + c.sales, 0) : 0;

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-3xl font-semibold text-maroon">Reports</h1>
        <p className="mt-1 text-sm text-charcoal/70">
          Revenue counts orders that are paid and not cancelled or refunded. All dates are in Indian time.
        </p>
      </div>

      <div className="rounded-lg border border-gold/40 bg-white p-4">
        <div className="flex flex-wrap gap-2">
          {list.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPresetId(p.id)}
              aria-pressed={presetId === p.id}
              className={`min-h-10 rounded-full px-4 text-sm ${presetId === p.id ? "bg-maroon text-cream" : "border border-maroon/30 text-maroon"}`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={chooseCustom}
            aria-pressed={presetId === "custom"}
            className={`min-h-10 rounded-full px-4 text-sm ${presetId === "custom" ? "bg-maroon text-cream" : "border border-maroon/30 text-maroon"}`}
          >
            Custom
          </button>
        </div>

        {presetId === "custom" && (
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              From
              <input type="date" className={input} max={todayIST()} value={custom.from} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} />
            </label>
            <label className="flex items-center gap-2">
              To
              <input type="date" className={input} max={todayIST()} value={custom.to} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} />
            </label>
            {custom.from && custom.to && custom.from > custom.to && <span className="text-red-700">The start date must come first</span>}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-charcoal/70">{valid ? rangeLabel(range.from, range.to) : "Choose both dates"}</p>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              Group by
              <select value={group} onChange={(e) => setGroup(e.target.value)} className={input}>
                <option value="">Automatic</option>
                <option value="day">Day</option>
                <option value="week">Week</option>
                <option value="month">Month</option>
              </select>
            </label>
            <button
              type="button"
              disabled={!valid || Boolean(exporting)}
              onClick={() => exportCsv("orders")}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-maroon px-4 text-maroon hover:bg-maroon hover:text-cream disabled:opacity-40"
            >
              <Download size={15} /> {exporting === "orders" ? "Preparing..." : "Orders CSV"}
            </button>
            <button
              type="button"
              disabled={!valid || Boolean(exporting)}
              onClick={() => exportCsv("products")}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-maroon px-4 text-maroon hover:bg-maroon hover:text-cream disabled:opacity-40"
            >
              <Download size={15} /> {exporting === "products" ? "Preparing..." : "Products CSV"}
            </button>
          </div>
        </div>
      </div>

      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!report && loading && <Loader />}

      {report && (
        <div className={`space-y-6 transition-opacity ${loading ? "opacity-60" : ""}`}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Card label="Revenue" value={formatPrice(s.revenue)} />
            <Card label="Orders" value={s.orders} />
            <Card label="Average order" value={formatPrice(s.averageOrderValue)} />
            <Card label="Pieces sold" value={s.units} />
            <Card label="Coupon discounts given" value={formatPrice(s.discounts)} />
            <Card label="Delivery charged" value={formatPrice(s.shipping)} />
            <Card label="Refunded" value={formatPrice(s.refundedAmount)} hint={`${s.refundedCount} order${s.refundedCount === 1 ? "" : "s"}`} />
            <Card label="Cancelled orders" value={s.cancelled} />
          </div>

          <Panel title={`${metric === "revenue" ? "Revenue" : "Orders"} by ${groupLabel}`}>
            <div className="mb-3 flex gap-2 text-sm">
              {[["revenue", "Revenue"], ["orders", "Orders"]].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMetric(id)}
                  aria-pressed={metric === id}
                  className={`min-h-9 rounded-full px-4 ${metric === id ? "bg-maroon text-cream" : "border border-maroon/30 text-maroon"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <BarChart
              ariaLabel={`${metric} by ${groupLabel}`}
              formatValue={metric === "revenue" ? formatCompactINR : (v) => String(Math.round(v))}
              data={report.series.map((p) => ({
                key: p.key,
                label: bucketLabel(p.key, report.group),
                value: metric === "revenue" ? p.revenue : p.orders,
                tooltip: `${bucketTitle(p.key, report.group)}: ${formatPrice(p.revenue)} from ${p.orders} order${p.orders === 1 ? "" : "s"}, ${p.units} piece${p.units === 1 ? "" : "s"}`,
              }))}
              emptyText="No sales in this period"
            />
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Best-selling products">
              {report.topProducts.length === 0 ? (
                <p className="text-sm text-charcoal/60">No sales in this period.</p>
              ) : (
                <ol className="space-y-3">
                  {report.topProducts.map((p, i) => (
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
              <p className="mt-3 text-xs text-charcoal/50">Sales are before coupons.</p>
            </Panel>

            <div className="space-y-6">
              <Panel title="Sales by category">
                {report.byCategory.length === 0 ? (
                  <p className="text-sm text-charcoal/60">No sales in this period.</p>
                ) : (
                  <ul className="space-y-3">
                    {report.byCategory.map((c) => {
                      const share = totalCategorySales ? Math.round((c.sales / totalCategorySales) * 100) : 0;
                      return (
                        <li key={c.name}>
                          <div className="flex justify-between text-sm">
                            <span className="font-medium text-maroon">{c.name}</span>
                            <span>{formatPrice(c.sales)} <span className="text-xs text-charcoal/60">({share}%)</span></span>
                          </div>
                          <div className="mt-1 h-2 overflow-hidden rounded bg-cream">
                            <div className="h-full bg-maroon" style={{ width: `${share}%` }} />
                          </div>
                          <p className="mt-0.5 text-xs text-charcoal/60">{c.units} piece{c.units === 1 ? "" : "s"}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Panel>

              <Panel title="Customers">
                <dl className="grid grid-cols-3 gap-3 text-center">
                  <div><dt className="text-xs text-charcoal/60">New sign-ups</dt><dd className="text-2xl font-semibold text-maroon">{report.customers.newCustomers}</dd></div>
                  <div><dt className="text-xs text-charcoal/60">Customers who bought</dt><dd className="text-2xl font-semibold text-maroon">{report.customers.buyers}</dd></div>
                  <div><dt className="text-xs text-charcoal/60">Bought again</dt><dd className="text-2xl font-semibold text-maroon">{report.customers.repeatBuyers}</dd></div>
                </dl>
              </Panel>

              <Panel title="Orders by status">
                {Object.keys(report.statusBreakdown).length === 0 ? (
                  <p className="text-sm text-charcoal/60">No orders in this period.</p>
                ) : (
                  <ul className="flex flex-wrap gap-2 text-sm">
                    {Object.entries(report.statusBreakdown).map(([status, count]) => (
                      <li key={status} className="rounded-full bg-cream px-3 py-1 text-maroon">
                        {STATUS_LABELS[status] ?? status}: <strong>{count}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
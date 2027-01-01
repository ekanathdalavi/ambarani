import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { toCsv } from "../utils/csv.js";
import {
  addDays,
  addMonths,
  daysBetween,
  isRealDate,
  istEnd,
  istStart,
  mondayOf,
  startOfMonthStr,
  todayIST,
} from "../utils/dates.js";

export const LOW_STOCK_LIMIT = 3; // "low stock" means this many pieces or fewer
const TZ = "Asia/Kolkata";
const MAX_DAYS = 731;
const REVENUE = { paymentStatus: "paid", orderStatus: { $ne: "cancelled" } };
const within = (start, end) => ({ paidAt: { $gte: start, $lte: end } });
const money = (n) => Math.round((n ?? 0) * 100) / 100;

// ---------------------------------------------------------------------------
// Ranges and buckets
// ---------------------------------------------------------------------------

export function parseRange(from, to) {
  const end = to ?? todayIST();
  const start = from ?? addDays(end, -29);
  if (!isRealDate(start) || !isRealDate(end)) throw new ApiError(400, "Please choose valid dates");
  if (start > end) throw new ApiError(400, "The start date cannot be after the end date");
  const days = daysBetween(start, end) + 1;
  if (days > MAX_DAYS) throw new ApiError(400, "Please choose a range of 2 years or less");
  return { from: start, to: end, days, start: istStart(start), end: istEnd(end) };
}

function chooseGroup(days, requested) {
  if (requested === "month") return "month";
  if (requested === "week") return "week";
  if (requested === "day" && days <= 92) return "day";
  return days <= 62 ? "day" : days <= 366 ? "week" : "month";
}

function buildBuckets(from, to, group) {
  const keys = [];
  if (group === "day") for (let d = from; d <= to; d = addDays(d, 1)) keys.push(d);
  else if (group === "week") for (let d = mondayOf(from); d <= to; d = addDays(d, 7)) keys.push(d);
  else for (let d = startOfMonthStr(from); d <= to; d = addMonths(d, 1)) keys.push(d);
  return keys;
}

// ---------------------------------------------------------------------------
// Building blocks
// ---------------------------------------------------------------------------

async function totals(start, end) {
  const [row] = await Order.aggregate([
    { $match: { ...REVENUE, ...within(start, end) } },
    {
      $group: {
        _id: null,
        revenue: { $sum: "$total" },
        orders: { $sum: 1 },
        units: { $sum: { $sum: "$items.quantity" } },
        discounts: { $sum: "$discount" },
        shipping: { $sum: "$shippingCharge" },
      },
    },
  ]);
  return {
    revenue: money(row?.revenue),
    orders: row?.orders ?? 0,
    units: row?.units ?? 0,
    discounts: money(row?.discounts),
    shipping: money(row?.shipping),
  };
}

async function buildSeries(range, group) {
  const truncate = { date: "$paidAt", unit: group, timezone: TZ, ...(group === "week" && { startOfWeek: "monday" }) };
  const rows = await Order.aggregate([
    { $match: { ...REVENUE, ...within(range.start, range.end) } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", timezone: TZ, date: { $dateTrunc: truncate } } },
        revenue: { $sum: "$total" },
        orders: { $sum: 1 },
        units: { $sum: { $sum: "$items.quantity" } },
      },
    },
  ]);
  const byKey = new Map(rows.map((r) => [r._id, r]));
  // Days with no sales are included as zeros, so charts never skip a day
  return buildBuckets(range.from, range.to, group).map((key) => {
    const r = byKey.get(key);
    return { key, revenue: money(r?.revenue), orders: r?.orders ?? 0, units: r?.units ?? 0 };
  });
}

async function topProducts(start, end, limit) {
  const rows = await Order.aggregate([
    { $match: { ...REVENUE, ...within(start, end) } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        name: { $first: "$items.name" },
        slug: { $first: "$items.slug" },
        image: { $first: "$items.image" },
        units: { $sum: "$items.quantity" },
        sales: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $sort: { units: -1, sales: -1 } },
    { $limit: limit },
  ]);
  return rows.map((r) => ({
    productId: String(r._id),
    name: r.name,
    slug: r.slug,
    image: r.image,
    units: r.units,
    sales: money(r.sales),
  }));
}

async function salesByCategory(start, end) {
  const rows = await Order.aggregate([
    { $match: { ...REVENUE, ...within(start, end) } },
    { $unwind: "$items" },
    { $lookup: { from: "products", localField: "items.product", foreignField: "_id", as: "p" } },
    { $unwind: "$p" },
    {
      $group: {
        _id: "$p.category",
        units: { $sum: "$items.quantity" },
        sales: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "c" } },
    { $sort: { sales: -1 } },
  ]);
  return rows.map((r) => ({ name: r.c[0]?.name ?? "Unknown", units: r.units, sales: money(r.sales) }));
}

async function statusBreakdown(start, end) {
  const rows = await Order.aggregate([
    { $match: { ...within(start, end), paymentStatus: { $in: ["paid", "refunded"] } } },
    { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
  ]);
  return Object.fromEntries(rows.map((r) => [r._id, r.count]));
}

async function customerStats(start, end) {
  const [newCustomers, [buyers]] = await Promise.all([
    User.countDocuments({ role: "customer", createdAt: { $gte: start, $lte: end } }),
    Order.aggregate([
      { $match: { ...REVENUE, ...within(start, end) } },
      { $group: { _id: "$user", n: { $sum: 1 } } },
      { $group: { _id: null, buyers: { $sum: 1 }, repeat: { $sum: { $cond: [{ $gt: ["$n", 1] }, 1, 0] } } } },
    ]),
  ]);
  return { newCustomers, buyers: buyers?.buyers ?? 0, repeatBuyers: buyers?.repeat ?? 0 };
}

async function refundAndCancelStats(start, end) {
  const [[refunded], cancelled] = await Promise.all([
    Order.aggregate([
      { $match: { paymentStatus: "refunded", "refund.requestedAt": { $gte: start, $lte: end } } },
      { $group: { _id: null, amount: { $sum: "$total" }, count: { $sum: 1 } } },
    ]),
    Order.countDocuments({ paidAt: { $exists: true }, cancelledAt: { $gte: start, $lte: end } }),
  ]);
  return { refundedAmount: money(refunded?.amount), refundedCount: refunded?.count ?? 0, cancelled };
}

const primaryImage = (images = []) => (images.find((i) => i.isPrimary) ?? images[0])?.url ?? null;

// ---------------------------------------------------------------------------
// Public functions
// ---------------------------------------------------------------------------

export async function salesReport({ from, to, group: requested }) {
  const range = parseRange(from, to);
  const group = chooseGroup(range.days, requested);

  const [summary, series, top, byCategory, statuses, customers, extra] = await Promise.all([
    totals(range.start, range.end),
    buildSeries(range, group),
    topProducts(range.start, range.end, 10),
    salesByCategory(range.start, range.end),
    statusBreakdown(range.start, range.end),
    customerStats(range.start, range.end),
    refundAndCancelStats(range.start, range.end),
  ]);

  return {
    range: { from: range.from, to: range.to, days: range.days },
    group,
    summary: {
      ...summary,
      averageOrderValue: summary.orders ? money(summary.revenue / summary.orders) : 0,
      ...extra,
    },
    series,
    topProducts: top,
    byCategory,
    statusBreakdown: statuses,
    customers,
  };
}

export async function overview() {
  const today = todayIST();
  const monthStart = startOfMonthStr(today);
  const prevStart = addMonths(monthStart, -1);
  const prevEnd = addDays(monthStart, -1);
  // Last month, but only the same number of days as this month so far
  const sameDay = addDays(prevStart, daysBetween(monthStart, today));
  const comparableEnd = sameDay > prevEnd ? prevEnd : sameDay;
  const last30 = parseRange(addDays(today, -29), today);

  const [allTime, thisMonth, lastMonth, customers, newCustomers, total, available, outOfStock, stock, lowStock, recent, top, series] =
    await Promise.all([
      totals(new Date(0), new Date()),
      totals(istStart(monthStart), istEnd(today)),
      totals(istStart(prevStart), istEnd(comparableEnd)),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "customer", createdAt: { $gte: istStart(monthStart) } }),
      Product.countDocuments({ isDeleted: false }),
      Product.countDocuments({ isDeleted: false, status: "available", stock: { $gt: 0 } }),
      Product.countDocuments({ isDeleted: false, status: "out_of_stock" }),
      Product.aggregate([
        { $match: { isDeleted: false, status: "available" } },
        { $group: { _id: null, units: { $sum: "$stock" } } },
      ]),
      Product.find({ isDeleted: false, status: "available", stock: { $gt: 0, $lte: LOW_STOCK_LIMIT } })
        .sort({ stock: 1 })
        .limit(6)
        .select("name slug stock images")
        .lean(),
      Order.find({ paidAt: { $exists: true } }).sort({ paidAt: -1 }).limit(6).populate("user", "name").lean(),
      topProducts(last30.start, last30.end, 5),
      buildSeries(last30, "day"),
    ]);

  return {
    revenue: {
      allTime: allTime.revenue,
      allTimeOrders: allTime.orders,
      thisMonth: thisMonth.revenue,
      thisMonthOrders: thisMonth.orders,
      lastMonthSamePeriod: lastMonth.revenue,
      change: lastMonth.revenue > 0 ? Math.round(((thisMonth.revenue - lastMonth.revenue) / lastMonth.revenue) * 100) : null,
    },
    customers: { total: customers, newThisMonth: newCustomers },
    products: { total, available, outOfStock, stockUnits: stock[0]?.units ?? 0, lowStockLimit: LOW_STOCK_LIMIT },
    lowStock: lowStock.map((p) => ({ id: String(p._id), name: p.name, slug: p.slug, stock: p.stock, image: primaryImage(p.images) })),
    recentOrders: recent.map((o) => ({
      id: String(o._id),
      orderNumber: o.orderNumber,
      customer: o.user?.name ?? o.shippingAddress.fullName,
      total: o.total,
      orderStatus: o.orderStatus,
      paidAt: o.paidAt,
    })),
    topProducts: top,
    series,
    range: { from: last30.from, to: last30.to },
  };
}

// ---------------------------------------------------------------------------
// CSV exports
// ---------------------------------------------------------------------------

const stamp = (d) => (d ? new Date(d).toLocaleString("sv-SE", { timeZone: TZ }).slice(0, 16) : "");

export async function exportOrdersCsv({ from, to }) {
  const range = parseRange(from, to);
  const orders = await Order.find({ paidAt: { $gte: range.start, $lte: range.end } })
    .sort({ paidAt: 1 })
    .limit(10000)
    .populate("user", "email")
    .lean();

  const headers = [
    "Order number", "Paid on (IST)", "Customer", "Phone", "Email", "City", "State", "Pincode", "Items", "Pieces",
    "Subtotal", "Coupon", "Discount", "Delivery", "Total", "Payment", "Order status", "Counted in revenue", "Payment ID",
  ];
  const rows = orders.map((o) => [
    o.orderNumber,
    stamp(o.paidAt),
    o.shippingAddress.fullName,
    o.shippingAddress.phone,
    o.user?.email ?? "",
    o.shippingAddress.city,
    o.shippingAddress.state,
    o.shippingAddress.pincode,
    o.items.map((i) => `${i.name} x${i.quantity}`).join("; "),
    o.items.reduce((sum, i) => sum + i.quantity, 0),
    o.subtotal,
    o.couponCode ?? "",
    o.discount,
    o.shippingCharge,
    o.total,
    o.paymentStatus,
    o.orderStatus,
    o.paymentStatus === "paid" && o.orderStatus !== "cancelled" ? "Yes" : "No",
    o.razorpayPaymentId ?? "",
  ]);
  return { filename: `ambarani-orders-${range.from}-to-${range.to}.csv`, csv: toCsv(headers, rows) };
}

export async function exportProductsCsv({ from, to }) {
  const range = parseRange(from, to);
  const sold = await topProducts(range.start, range.end, 1000);
  const products = await Product.find({ _id: { $in: sold.map((s) => s.productId) } })
    .select("stock price category")
    .populate("category", "name")
    .lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const headers = ["Product", "Category", "Pieces sold", "Sales before coupons", "Price now", "Stock now"];
  const rows = sold.map((s) => {
    const p = byId.get(s.productId);
    return [s.name, p?.category?.name ?? "", s.units, s.sales, p?.price ?? "", p?.stock ?? ""];
  });
  return { filename: `ambarani-products-${range.from}-to-${range.to}.csv`, csv: toCsv(headers, rows) };
}
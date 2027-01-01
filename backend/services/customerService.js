import Address from "../models/Address.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

const REVENUE = { paymentStatus: "paid", orderStatus: { $ne: "cancelled" } };
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const publicUser = (u) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  phone: u.phone ?? "",
  isActive: u.isActive,
  joinedAt: u.createdAt,
});

export async function listCustomers({ search, status, page = 1, limit = 20 }) {
  const filter = { role: "customer" };
  if (status === "active") filter.isActive = true;
  if (status === "disabled") filter.isActive = false;
  if (search) {
    const rx = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
  ]);

  const stats = await Order.aggregate([
    { $match: { user: { $in: users.map((u) => u._id) }, ...REVENUE, paidAt: { $exists: true } } },
    { $group: { _id: "$user", orders: { $sum: 1 }, spent: { $sum: "$total" }, lastOrder: { $max: "$paidAt" } } },
  ]);
  const byUser = new Map(stats.map((s) => [String(s._id), s]));

  return {
    customers: users.map((u) => {
      const s = byUser.get(String(u._id));
      return { ...publicUser(u), orders: s?.orders ?? 0, spent: Math.round((s?.spent ?? 0) * 100) / 100, lastOrderAt: s?.lastOrder ?? null };
    }),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export async function getCustomer(id) {
  const user = await User.findOne({ _id: id, role: "customer" }).lean();
  if (!user) throw new ApiError(404, "Customer not found");

  const [addresses, orders] = await Promise.all([
    Address.find({ user: id }).sort({ isDefault: -1, updatedAt: -1 }).lean(),
    Order.find({ user: id, paidAt: { $exists: true } }).sort({ paidAt: -1 }).limit(50).lean(),
  ]);

  const counted = orders.filter((o) => o.paymentStatus === "paid" && o.orderStatus !== "cancelled");
  return {
    customer: {
      ...publicUser(user),
      orders: counted.length,
      spent: Math.round(counted.reduce((sum, o) => sum + o.total, 0) * 100) / 100,
    },
    addresses: addresses.map((a) => ({
      id: String(a._id),
      fullName: a.fullName,
      phone: a.phone,
      line1: a.line1,
      line2: a.line2,
      city: a.city,
      state: a.state,
      pincode: a.pincode,
      isDefault: a.isDefault,
    })),
    orders: orders.map((o) => ({
      id: String(o._id),
      orderNumber: o.orderNumber,
      total: o.total,
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      paidAt: o.paidAt,
    })),
  };
}

// Customers are disabled, never deleted, so their order history stays intact
export async function setCustomerActive(id, isActive) {
  const user = await User.findOneAndUpdate({ _id: id, role: "customer" }, { $set: { isActive } }, { returnDocument: "after" });
  if (!user) throw new ApiError(404, "Customer not found");
  return publicUser(user);
}
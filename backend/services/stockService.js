import Order from "../models/Order.js";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";

// Keeps "available / out of stock" in step with the real stock number
async function syncStatus(productIds) {
  await Product.updateMany(
    { _id: { $in: productIds }, status: "available", stock: { $lte: 0 } },
    { $set: { status: "out_of_stock" } }
  );
  await Product.updateMany(
    { _id: { $in: productIds }, status: "out_of_stock", stock: { $gt: 0 } },
    { $set: { status: "available" } }
  );
}

export async function releaseStock(items) {
  for (const item of items) {
    await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } });
  }
  await syncStatus(items.map((i) => i.productId));
}

// Takes stock out of the shop. Every product is checked and reduced in ONE atomic step,
// so two customers can never both get the last piece. All or nothing.
export async function reserveStock(items) {
  const reserved = [];
  for (const item of items) {
    const result = await Product.updateOne(
      { _id: item.productId, isDeleted: false, status: "available", stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (result.modifiedCount !== 1) {
      await releaseStock(reserved);
      throw new ApiError(409, `Sorry, "${item.name}" is no longer available in the quantity you chose.`);
    }
    reserved.push(item);
  }
  await syncStatus(reserved.map((i) => i.productId));
  return reserved;
}

// Gives an order's stock back, exactly once, however many times this is called
export async function releaseOrderStock(orderId) {
  const order = await Order.findOneAndUpdate(
    { _id: orderId, stockDeducted: true },
    { $set: { stockDeducted: false } },
    { returnDocument: "before" }
  );
  if (!order) return false;
  await releaseStock(order.items.map((i) => ({ productId: String(i.product), quantity: i.quantity })));
  return true;
}
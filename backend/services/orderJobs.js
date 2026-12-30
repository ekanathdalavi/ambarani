import { expireStaleOrders } from "./paymentService.js";

const EVERY_MS = 2 * 60 * 1000;

export function startOrderJobs() {
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    try {
      const released = await expireStaleOrders();
      if (released) console.log(`Released ${released} unpaid order(s)`);
    } catch (err) {
      console.error("Order cleanup failed:", err.message);
    } finally {
      running = false;
    }
  };
  run();
  setInterval(run, EVERY_MS).unref();
}
import { matchedData } from "express-validator";
import * as analytics from "../services/analyticsService.js";

const q = (req) => matchedData(req, { locations: ["query"] });

export const getOverview = async (req, res) => {
  res.json({ success: true, data: await analytics.overview() });
};

export const getSales = async (req, res) => {
  res.json({ success: true, data: await analytics.salesReport(q(req)) });
};

export const exportCsv = async (req, res) => {
  const { type, from, to } = q(req);
  const { filename, csv } = type === "orders" ? await analytics.exportOrdersCsv({ from, to }) : await analytics.exportProductsCsv({ from, to });
  res.set({
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${filename}"`,
    "Cache-Control": "no-store",
  });
  res.send(csv);
};
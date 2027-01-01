import { matchedData } from "express-validator";
import * as customers from "../services/customerService.js";

export const listCustomers = async (req, res) => {
  res.json({ success: true, data: await customers.listCustomers(matchedData(req, { locations: ["query"] })) });
};

export const getCustomer = async (req, res) => {
  res.json({ success: true, data: await customers.getCustomer(req.params.id) });
};

export const setActive = async (req, res) => {
  const { isActive } = matchedData(req, { locations: ["body"] });
  const customer = await customers.setCustomerActive(req.params.id, isActive);
  res.json({
    success: true,
    message: isActive ? "Account enabled" : "Account disabled. The customer can no longer log in.",
    data: { customer },
  });
};
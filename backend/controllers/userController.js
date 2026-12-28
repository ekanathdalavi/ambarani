import { matchedData } from "express-validator";
import * as addresses from "../services/addressService.js";
import * as users from "../services/userService.js";

const fields = (req) => matchedData(req, { locations: ["body"] });

export const updateProfile = async (req, res) => {
  const data = fields(req);
  if (req.body.phone === "") data.phone = ""; // an empty phone means "remove it"
  const user = await users.updateProfile(req.user._id, data);
  res.json({ success: true, message: "Profile updated", data: { user } });
};

export const listAddresses = async (req, res) => {
  res.json({ success: true, data: { addresses: await addresses.listAddresses(req.user._id) } });
};

export const createAddress = async (req, res) => {
  const address = await addresses.createAddress(req.user._id, fields(req));
  res.status(201).json({ success: true, message: "Address saved", data: { address } });
};

export const updateAddress = async (req, res) => {
  const address = await addresses.updateAddress(req.user._id, req.params.id, fields(req));
  res.json({ success: true, message: "Address updated", data: { address } });
};

export const setDefault = async (req, res) => {
  await addresses.setDefaultAddress(req.user._id, req.params.id);
  res.json({ success: true, message: "Default address updated" });
};

export const deleteAddress = async (req, res) => {
  await addresses.deleteAddress(req.user._id, req.params.id);
  res.json({ success: true, message: "Address deleted" });
};
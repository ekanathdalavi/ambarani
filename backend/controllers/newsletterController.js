import { matchedData } from "express-validator";
import Subscriber from "../models/Subscriber.js";

export const subscribe = async (req, res) => {
  const { email } = matchedData(req, { locations: ["body"] });
  // Same reply whether or not the address was already on the list, so nobody can probe it
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.status(201).json({ success: true, message: "Thank you for subscribing!" });
};
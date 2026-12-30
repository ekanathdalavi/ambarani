import { listPublicEvents } from "../services/eventService.js";

export const getEvents = async (req, res) => {
  res.json({ success: true, data: await listPublicEvents() });
};
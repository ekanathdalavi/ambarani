import { matchedData } from "express-validator";
import * as events from "../services/eventService.js";
import { normalizeSingleImage } from "../services/mediaService.js";
import { todayIST } from "../utils/dates.js";

function eventData(req) {
  const data = matchedData(req, { locations: ["body"] });
  if (req.body.mapUrl === "") data.mapUrl = ""; // an empty map link means "remove it"
  const image = normalizeSingleImage(req.body.image); // only files from our own Cloudinary folder
  if (image !== undefined) data.image = image;
  return data;
}

export const listEvents = async (req, res) => {
  res.json({ success: true, data: { events: await events.listAllEvents(), today: todayIST() } });
};

export const createEvent = async (req, res) => {
  const event = await events.createEvent(eventData(req));
  res.status(201).json({ success: true, message: "Event created", data: { event } });
};

export const updateEvent = async (req, res) => {
  const event = await events.updateEvent(req.params.id, eventData(req));
  res.json({ success: true, message: "Event updated", data: { event } });
};

export const deleteEvent = async (req, res) => {
  await events.deleteEvent(req.params.id);
  res.json({ success: true, message: "Event deleted" });
};
import Event from "../models/Event.js";
import ApiError from "../utils/ApiError.js";
import { todayIST } from "../utils/dates.js";
import { uniqueSlug } from "../utils/slugify.js";
import { deleteAssets } from "./mediaService.js";

// ---- Public ----
export async function listPublicEvents() {
  const today = todayIST();
  const [upcoming, past] = await Promise.all([
    Event.find({ isPublished: true, endDate: { $gte: today } }).sort({ startDate: 1 }).limit(50),
    Event.find({ isPublished: true, endDate: { $lt: today } }).sort({ startDate: -1 }).limit(6),
  ]);
  return { upcoming, past, today };
}

// ---- Admin ----
export const listAllEvents = () => Event.find().sort({ startDate: -1 });

export async function createEvent({ image, ...data }) {
  const slug = await uniqueSlug(Event, data.title);
  return Event.create({ ...data, slug, ...(image && { image }) });
}

export async function updateEvent(id, { image, ...data }) {
  const event = await Event.findById(id);
  if (!event) throw new ApiError(404, "Event not found");

  const oldPublicId = event.image?.publicId;
  event.set(data);
  if (image !== undefined) event.set("image", image === null ? undefined : image);
  await event.save();

  const newPublicId = event.image?.publicId;
  if (oldPublicId && oldPublicId !== newPublicId) {
    await deleteAssets([{ publicId: oldPublicId, resourceType: "image" }]);
  }
  return event;
}

export async function deleteEvent(id) {
  const event = await Event.findById(id);
  if (!event) throw new ApiError(404, "Event not found");
  await event.deleteOne();
  if (event.image?.publicId) await deleteAssets([{ publicId: event.image.publicId, resourceType: "image" }]);
}
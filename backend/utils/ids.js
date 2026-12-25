import ApiError from "./ApiError.js";

const OBJECT_ID = /^[a-f\d]{24}$/i;

export function normalizeIds(ids, label = "ids", max = 50) {
  if (ids === undefined) return undefined;
  if (!Array.isArray(ids) || ids.length > max) throw new ApiError(400, `Invalid ${label}`);
  const unique = [...new Set(ids.map(String))];
  if (!unique.every((id) => OBJECT_ID.test(id))) throw new ApiError(400, `Invalid ${label}`);
  return unique;
}
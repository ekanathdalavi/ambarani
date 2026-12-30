import crypto from "crypto";
import cloudinary, { cloudinaryReady } from "../config/cloudinary.js";
import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";

const MB = 1024 * 1024;

export const UPLOAD_KINDS = {
  "product-image": { folder: "ambarani/products", resourceType: "image", formats: "jpg,jpeg,png,webp", maxBytes: 10 * MB },
  "product-video": { folder: "ambarani/videos", resourceType: "video", formats: "mp4,mov,webm", maxBytes: 100 * MB },
  "category-image": { folder: "ambarani/categories", resourceType: "image", formats: "jpg,jpeg,png,webp", maxBytes: 10 * MB },
  "collection-banner": { folder: "ambarani/collections", resourceType: "image", formats: "jpg,jpeg,png,webp", maxBytes: 10 * MB },
  "event-banner": { folder: "ambarani/events", resourceType: "image", formats: "jpg,jpeg,png,webp", maxBytes: 10 * MB },
};

function assertReady() {
  if (!cloudinaryReady) {
    throw new ApiError(503, "Media storage is not configured. Add the Cloudinary keys to backend/.env.");
  }
}

// The server picks the file's storage name. The browser cannot choose it.
export function signUpload(kind) {
  assertReady();
  const cfg = UPLOAD_KINDS[kind];
  if (!cfg) throw new ApiError(400, "Unknown upload type");

  const timestamp = Math.round(Date.now() / 1000);
  const publicId = `${cfg.folder}/${crypto.randomBytes(12).toString("hex")}`;
  const toSign = { allowed_formats: cfg.formats, public_id: publicId, timestamp };
  const signature = cloudinary.utils.api_sign_request(toSign, env.CLOUDINARY_API_SECRET);

  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${cfg.resourceType}/upload`,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    signature,
    publicId,
    allowedFormats: cfg.formats,
    resourceType: cfg.resourceType,
    maxBytes: cfg.maxBytes,
  };
}

const baseUrl = () => `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/`;

// Accept only files that live in OUR Cloudinary account and OUR folder
function checkAsset(item, resourceType, label) {
  assertReady();
  const url = typeof item?.url === "string" ? item.url : "";
  const publicId = typeof item?.publicId === "string" ? item.publicId : "";
  const valid =
    url.startsWith(`${baseUrl()}${resourceType}/upload/`) &&
    publicId.startsWith("ambarani/") &&
    !publicId.includes("..") &&
    url.includes(publicId);
  if (!valid) throw new ApiError(400, `Invalid ${label}. Please upload files with the admin uploader.`);
  return { url, publicId };
}

export function normalizeImages(items) {
  if (items === undefined) return undefined;
  if (!Array.isArray(items) || items.length > 10) {
    throw new ApiError(400, "A product can have up to 10 images");
  }
  const seen = new Set();
  const list = items.map((item) => {
    const { url, publicId } = checkAsset(item, "image", "image");
    if (seen.has(publicId)) throw new ApiError(400, "The same image was added twice");
    seen.add(publicId);
    return { url, publicId, isPrimary: Boolean(item.isPrimary) };
  });

  // Exactly one primary image: the first one marked, otherwise the first in the list
  let primary = list.findIndex((i) => i.isPrimary);
  if (primary === -1 && list.length) primary = 0;
  return list.map((img, i) => ({ ...img, isPrimary: i === primary, order: i }));
}

export function normalizeVideos(items) {
  if (items === undefined) return undefined;
  if (!Array.isArray(items) || items.length > 5) {
    throw new ApiError(400, "A product can have up to 5 videos");
  }
  const seen = new Set();
  return items.map((item, i) => {
    const { url, publicId } = checkAsset(item, "video", "video");
    if (seen.has(publicId)) throw new ApiError(400, "The same video was added twice");
    seen.add(publicId);

    const duration = Number(item.duration);
    const format = typeof item.format === "string" && /^[a-z0-9]{2,5}$/i.test(item.format) ? item.format : undefined;
    const customThumb =
      typeof item.thumbnailUrl === "string" && item.thumbnailUrl.startsWith(baseUrl()) ? item.thumbnailUrl : null;

    return {
      url,
      publicId,
      title: typeof item.title === "string" ? item.title.trim().slice(0, 100) : undefined,
      // No thumbnail given? Cloudinary makes one from a frame of the video
      thumbnailUrl:
        customThumb ||
        cloudinary.url(publicId, {
          resource_type: "video",
          format: "jpg",
          secure: true,
          transformation: [{ start_offset: "1", width: 800, crop: "limit", quality: "auto" }],
        }),
      duration: Number.isFinite(duration) && duration >= 0 ? duration : undefined,
      format,
      order: i,
    };
  });
}

// For category images and collection banners: undefined = unchanged, null = remove
export function normalizeSingleImage(item) {
  if (item === undefined) return undefined;
  if (item === null) return null;
  return checkAsset(item, "image", "image");
}

// Best effort: a failed delete is logged but never blocks saving
export async function deleteAssets(assets) {
  if (!cloudinaryReady || !assets.length) return;
  const results = await Promise.allSettled(
    assets.map((a) => cloudinary.uploader.destroy(a.publicId, { resource_type: a.resourceType, invalidate: true }))
  );
  results.forEach((r, i) => {
    if (r.status === "rejected") console.warn(`Could not delete ${assets[i].publicId} from Cloudinary`);
  });
}
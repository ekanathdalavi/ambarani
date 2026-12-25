const UPLOAD = "/upload/";
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;

export const isCloudinary = (url) =>
  typeof url === "string" && url.includes("res.cloudinary.com") && url.includes(UPLOAD);

// Raw transform insert (used for videos)
export const withTransform = (url, transform) =>
  isCloudinary(url) ? url.replace(UPLOAD, `${UPLOAD}${transform}/`) : url;

// For photos: Cloudinary picks WebP/AVIF automatically, but only when the URL has no file extension
function imageUrl(url, transform) {
  if (!isCloudinary(url) || url.includes("/video/upload/")) return url;
  return url.replace(UPLOAD, `${UPLOAD}${transform}/`).replace(IMAGE_EXT, "");
}

export const optimizedImage = (url, width = 600) => imageUrl(url, `f_auto,q_auto,c_limit,w_${width}`);
// Cards: a fixed 3:4 crop, so every card in a grid lines up
export const cardImage = (url, width = 480) => imageUrl(url, `f_auto,q_auto,c_fill,g_auto,ar_3:4,w_${width}`);
export const squareImage = (url, width = 400) => imageUrl(url, `f_auto,q_auto,c_fill,g_auto,ar_1:1,w_${width}`);

// Lets the phone download a small image and the desktop a big one
export const srcSetFor = (url, widths, build = optimizedImage) =>
  isCloudinary(url) && !url.includes("/video/upload/")
    ? widths.map((w) => `${build(url, w)} ${w}w`).join(", ")
    : undefined;

// An MP4 (H.264) version plays on every phone and browser, even if the original is a .mov
export const videoMp4 = (url) =>
  withTransform(url, "f_mp4,vc_h264,q_auto").replace(/\.[a-z0-9]+$/i, ".mp4");

export const formatDuration = (seconds) => {
  if (!seconds) return "";
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// Main photo first, then the rest in the order the admin chose
export function orderedImages(product) {
  const list = [...(product?.images || [])].sort((a, b) => a.order - b.order);
  const primary = list.findIndex((i) => i.isPrimary);
  if (primary > 0) list.unshift(list.splice(primary, 1)[0]);
  return list;
}
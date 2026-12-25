const UPLOAD = "/upload/";
const isCloudinary = (url) =>
  typeof url === "string" && url.includes("res.cloudinary.com") && url.includes(UPLOAD);

// Cloudinary resizes and compresses on the fly when we add instructions to the URL
export const withTransform = (url, transform) =>
  isCloudinary(url) ? url.replace(UPLOAD, `${UPLOAD}${transform}/`) : url;

export const optimizedImage = (url, width = 600) =>
  withTransform(url, `f_auto,q_auto,c_limit,w_${width}`);

// An MP4 (H.264) version plays on every phone and browser, even if the original is a .mov
export const videoMp4 = (url) =>
  withTransform(url, "f_mp4,vc_h264,q_auto").replace(/\.[a-z0-9]+$/i, ".mp4");

export const formatDuration = (seconds) => {
  if (!seconds) return "";
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
import axios from "axios"; // plain axios on purpose: no login cookie goes to Cloudinary
import api from "./api";

// Direct browser-to-Cloudinary upload with a signature from our server
export async function uploadMedia(file, kind, onProgress) {
  const { data } = await api.get("/admin/uploads/sign", { params: { kind } });
  const sign = data.data;

  const isVideo = sign.resourceType === "video";
  if (!file.type.startsWith(isVideo ? "video/" : "image/")) {
    throw new Error(`"${file.name}" is not ${isVideo ? "a video" : "an image"} file`);
  }
  if (file.size > sign.maxBytes) {
    throw new Error(`"${file.name}" is too large. The maximum is ${Math.round(sign.maxBytes / 1024 / 1024)} MB.`);
  }

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", sign.apiKey);
  form.append("timestamp", sign.timestamp);
  form.append("signature", sign.signature);
  form.append("public_id", sign.publicId);
  form.append("allowed_formats", sign.allowedFormats);

  try {
    const res = await axios.post(sign.uploadUrl, form, {
      onUploadProgress: (e) =>
        onProgress?.(Math.min(99, Math.round((e.loaded * 100) / (e.total || file.size)))),
    });
    onProgress?.(100);
    const r = res.data;
    return { url: r.secure_url, publicId: r.public_id, format: r.format, duration: r.duration };
  } catch (err) {
    throw new Error(err.response?.data?.error?.message || "Upload failed. Please try again.");
  }
}
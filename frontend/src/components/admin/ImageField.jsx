import { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { uploadMedia } from "../../services/uploadService";
import { optimizedImage } from "../../utils/media";

export default function ImageField({ label, kind, value, onChange }) {
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setProgress(0);
    try {
      const asset = await uploadMedia(file, kind, setProgress);
      onChange({ url: asset.url, publicId: asset.publicId });
    } catch (err) {
      setError(err.userMessage || err.message);
    } finally {
      setProgress(null);
    }
  };

  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-maroon">{label}</span>
      <div className="flex items-center gap-4">
        <div className="relative flex h-24 w-32 items-center justify-center overflow-hidden rounded-lg border border-gold/40 bg-cream/40">
          {value ? (
            <img src={optimizedImage(value.url, 300)} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="text-maroon/40" />
          )}
          {progress !== null && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm font-medium text-maroon">
              {progress}%
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <label className="cursor-pointer rounded-full border border-maroon px-4 py-1.5 text-center text-maroon hover:bg-maroon hover:text-cream">
            {value ? "Replace" : "Upload"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" />
          </label>
          {value && (
            <button type="button" onClick={() => onChange(null)} className="inline-flex items-center justify-center gap-1 text-red-700">
              <Trash2 size={14} /> Remove
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
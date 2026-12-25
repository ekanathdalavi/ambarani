import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Film, ImagePlus, RefreshCw, Star, Trash2 } from "lucide-react";
import { uploadMedia } from "../../services/uploadService";
import { formatDuration, optimizedImage } from "../../utils/media";
import VideoPlayer from "../VideoPlayer";

const iconBtn =
  "flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-maroon shadow hover:bg-white disabled:opacity-40";

function QueueList({ queue, dismiss }) {
  if (!queue.length) return null;
  return (
    <ul className="mt-3 space-y-2">
      {queue.map((item) => (
        <li key={item.id} className="rounded border border-gold/30 bg-white p-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate">{item.name}</span>
            {item.error ? (
              <button type="button" onClick={() => dismiss(item.id)} className="text-maroon underline">Dismiss</button>
            ) : (
              <span>{item.progress}%</span>
            )}
          </div>
          {item.error ? (
            <p className="mt-1 text-red-700">{item.error}</p>
          ) : (
            <div className="mt-1 h-1.5 overflow-hidden rounded bg-cream">
              <div className="h-full bg-gold transition-all" style={{ width: `${item.progress}%` }} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

// `onChange` receives an updater function, so edits never overwrite each other
export function ImageManager({ images, onChange, uploads, max = 10 }) {
  const [replacing, setReplacing] = useState({}); // publicId -> progress
  const [notice, setNotice] = useState("");

  const pending = uploads.queue.filter((q) => !q.error).length;
  const slots = Math.max(0, max - images.length - pending);

  const onPick = (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    setNotice(files.length > slots ? `Only ${slots} more image(s) can be added (maximum ${max}).` : "");
    uploads.upload(files.slice(0, slots));
  };

  const move = (i, dir) =>
    onChange((list) => {
      const j = i + dir;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const makePrimary = (publicId) =>
    onChange((list) => list.map((img) => ({ ...img, isPrimary: img.publicId === publicId })));

  const remove = (publicId) =>
    onChange((list) => {
      const next = list.filter((img) => img.publicId !== publicId);
      if (next.length && !next.some((img) => img.isPrimary)) next[0] = { ...next[0], isPrimary: true };
      return next;
    });

  const replace = async (oldId, file) => {
    setNotice("");
    setReplacing((r) => ({ ...r, [oldId]: 0 }));
    try {
      const asset = await uploadMedia(file, "product-image", (p) => setReplacing((r) => ({ ...r, [oldId]: p })));
      onChange((list) =>
        list.map((img) =>
          img.publicId === oldId ? { url: asset.url, publicId: asset.publicId, isPrimary: img.isPrimary } : img
        )
      );
    } catch (err) {
      setNotice(err.userMessage || err.message);
    } finally {
      setReplacing((r) => {
        const next = { ...r };
        delete next[oldId];
        return next;
      });
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-charcoal/60">
          {images.length} of {max} images · JPG, PNG or WebP up to 10 MB · the first star is the main photo
        </p>
        <label className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-maroon px-4 py-1.5 text-sm text-maroon hover:bg-maroon hover:text-cream ${slots === 0 ? "pointer-events-none opacity-40" : ""}`}>
          <ImagePlus size={16} /> Add images
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={onPick} className="sr-only" />
        </label>
      </div>

      {notice && <p className="mt-2 text-xs text-red-700">{notice}</p>}
      <QueueList queue={uploads.queue} dismiss={uploads.dismiss} />

      {images.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((img, i) => (
            <li key={img.publicId} className="overflow-hidden rounded-lg border border-gold/40 bg-white">
              <div className="relative aspect-[3/4] bg-cream/40">
                <img src={optimizedImage(img.url, 400)} alt={`Product photo ${i + 1}`} className="h-full w-full object-cover" />
                {img.isPrimary && (
                  <span className="absolute left-2 top-2 rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-medium text-maroon-dark">
                    Main photo
                  </span>
                )}
                {replacing[img.publicId] !== undefined && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm font-medium text-maroon">
                    {replacing[img.publicId]}%
                  </div>
                )}
              </div>
              <div className="flex flex-wrap justify-center gap-1.5 p-2">
                <button type="button" className={iconBtn} aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowLeft size={15} />
                </button>
                <button type="button" className={iconBtn} aria-label="Move later" disabled={i === images.length - 1} onClick={() => move(i, 1)}>
                  <ArrowRight size={15} />
                </button>
                <button type="button" className={iconBtn} aria-label="Make main photo" disabled={img.isPrimary} onClick={() => makePrimary(img.publicId)}>
                  <Star size={15} className={img.isPrimary ? "fill-current text-gold-dark" : ""} />
                </button>
                <label className={`${iconBtn} cursor-pointer`} aria-label="Replace photo">
                  <RefreshCw size={15} />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) replace(img.publicId, file);
                    }}
                  />
                </label>
                <button type="button" className={`${iconBtn} text-red-700`} aria-label="Remove photo" onClick={() => remove(img.publicId)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function VideoManager({ videos, onChange, uploads, max = 5 }) {
  const [replacing, setReplacing] = useState({}); // publicId -> progress
  const [coverBusy, setCoverBusy] = useState({});
  const [notice, setNotice] = useState("");

  const pending = uploads.queue.filter((q) => !q.error).length;
  const slots = Math.max(0, max - videos.length - pending);

  const onPick = (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    if (!files.length) return;
    setNotice(files.length > slots ? `Only ${slots} more video(s) can be added (maximum ${max}).` : "");
    uploads.upload(files.slice(0, slots));
  };

  const patch = (publicId, changes) =>
    onChange((list) => list.map((v) => (v.publicId === publicId ? { ...v, ...changes } : v)));

  const move = (i, dir) =>
    onChange((list) => {
      const j = i + dir;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const remove = (publicId) => onChange((list) => list.filter((v) => v.publicId !== publicId));

  const replaceVideo = async (oldId, file) => {
    setNotice("");
    setReplacing((r) => ({ ...r, [oldId]: 0 }));
    try {
      const asset = await uploadMedia(file, "product-video", (p) => setReplacing((r) => ({ ...r, [oldId]: p })));
      onChange((list) =>
        list.map((v) =>
          v.publicId === oldId
            ? { ...v, url: asset.url, publicId: asset.publicId, duration: asset.duration, format: asset.format, thumbnailUrl: undefined }
            : v
        )
      );
    } catch (err) {
      setNotice(err.userMessage || err.message);
    } finally {
      setReplacing((r) => {
        const next = { ...r };
        delete next[oldId];
        return next;
      });
    }
  };

  const uploadCover = async (publicId, file) => {
    setNotice("");
    setCoverBusy((c) => ({ ...c, [publicId]: true }));
    try {
      const asset = await uploadMedia(file, "product-image");
      patch(publicId, { thumbnailUrl: asset.url });
    } catch (err) {
      setNotice(err.userMessage || err.message);
    } finally {
      setCoverBusy((c) => {
        const next = { ...c };
        delete next[publicId];
        return next;
      });
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-charcoal/60">
          {videos.length} of {max} videos · MP4, MOV or WebM up to 100 MB · short clips (10 to 30 seconds) load fastest
        </p>
        <label className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-maroon px-4 py-1.5 text-sm text-maroon hover:bg-maroon hover:text-cream ${slots === 0 ? "pointer-events-none opacity-40" : ""}`}>
          <Film size={16} /> Add videos
          <input type="file" multiple accept="video/mp4,video/quicktime,video/webm" onChange={onPick} className="sr-only" />
        </label>
      </div>

      {notice && <p className="mt-2 text-xs text-red-700">{notice}</p>}
      <QueueList queue={uploads.queue} dismiss={uploads.dismiss} />

      {videos.length > 0 && (
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {videos.map((v, i) => (
            <li key={v.publicId} className="rounded-lg border border-gold/40 bg-white p-3">
              <div className="relative">
                <VideoPlayer src={v.url} poster={v.thumbnailUrl} className="aspect-video w-full rounded bg-black" />
                {replacing[v.publicId] !== undefined && (
                  <div className="absolute inset-0 flex items-center justify-center rounded bg-white/80 text-sm font-medium text-maroon">
                    Uploading {replacing[v.publicId]}%
                  </div>
                )}
              </div>

              <input
                value={v.title || ""}
                maxLength={100}
                placeholder="Video title (optional)"
                onChange={(e) => patch(v.publicId, { title: e.target.value })}
                className="mt-3 w-full rounded border border-maroon/30 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal/70">
                <span>
                  {[v.format?.toUpperCase(), formatDuration(v.duration)].filter(Boolean).join(" · ") || "Video"}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" className={`${iconBtn} border border-maroon/20`} aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                    <ArrowUp size={15} />
                  </button>
                  <button type="button" className={`${iconBtn} border border-maroon/20`} aria-label="Move down" disabled={i === videos.length - 1} onClick={() => move(i, 1)}>
                    <ArrowDown size={15} />
                  </button>
                  <label className={`${iconBtn} cursor-pointer border border-maroon/20`} aria-label="Replace video">
                    <RefreshCw size={15} />
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime,video/webm"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) replaceVideo(v.publicId, file);
                      }}
                    />
                  </label>
                  <button type="button" className={`${iconBtn} border border-maroon/20 text-red-700`} aria-label="Remove video" onClick={() => remove(v.publicId)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3 text-xs">
                {v.thumbnailUrl ? (
                  <img src={optimizedImage(v.thumbnailUrl, 160)} alt="" className="h-10 w-16 rounded object-cover" />
                ) : (
                  <span className="text-charcoal/60">Cover is made automatically when you save</span>
                )}
                <label className="cursor-pointer text-maroon underline">
                  {coverBusy[v.publicId] ? "Uploading..." : "Upload your own cover"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) uploadCover(v.publicId, file);
                    }}
                  />
                </label>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
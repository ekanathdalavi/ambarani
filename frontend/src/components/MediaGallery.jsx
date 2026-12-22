import { useEffect, useState } from "react";
import { Play, X } from "lucide-react";

export default function MediaGallery({ images = [], videos = [], name }) {
  const items = [
    ...images.map((src) => ({ type: "image", src })),
    ...videos.map((v) => ({ type: "video", src: v.url, thumb: v.thumbnail, title: v.title })),
  ];

  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState({ on: false, x: 50, y: 50 });
  const [lightbox, setLightbox] = useState(false);

  // Close the full-screen view with the Esc key
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => e.key === "Escape" && setLightbox(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  if (items.length === 0) {
    return <div className="aspect-[3/4] rounded-lg bg-cream/40" />;
  }

  const current = items[Math.min(active, items.length - 1)];

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({
      on: true,
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div>
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-gold/30 bg-cream/40">
        {current.type === "image" ? (
          <button
            type="button"
            onClick={() => setLightbox(true)}
            onMouseMove={handleMove}
            onMouseLeave={() => setZoom((z) => ({ ...z, on: false }))}
            aria-label="Zoom image"
            className="h-full w-full cursor-zoom-in"
          >
            <img
              src={current.src}
              alt={name}
              className={`h-full w-full object-cover transition-transform duration-200 ${
                zoom.on ? "scale-[1.8]" : "scale-100"
              }`}
              style={{ transformOrigin: `${zoom.x}% ${zoom.y}%` }}
            />
          </button>
        ) : (
          <video
            key={current.src}
            src={current.src}
            poster={current.thumb}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full bg-black object-contain"
          />
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {items.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={item.type === "video" ? "Play video" : `Show photo ${i + 1}`}
              className={`relative h-20 w-16 shrink-0 overflow-hidden rounded border-2 transition ${
                i === active ? "border-gold" : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              {item.type === "image" ? (
                <img src={item.src} alt="" loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <>
                  {item.thumb ? (
                    <img src={item.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <video
                      src={`${item.src}#t=0.5`}
                      muted
                      preload="metadata"
                      className="pointer-events-none h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
                    <Play size={18} className="fill-current" />
                  </span>
                </>
              )}
            </button>
          ))}
        </div>
      )}

      {lightbox && current.type === "image" && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightbox(false)}
          role="dialog"
          aria-modal="true"
        >
          <button className="absolute right-4 top-4 text-white" aria-label="Close">
            <X size={30} />
          </button>
          <img
            src={current.src}
            alt={name}
            className="max-h-full max-w-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
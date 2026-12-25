import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import VideoPlayer from "./VideoPlayer";
import { optimizedImage, srcSetFor } from "../utils/media";

const WIDTHS = [480, 720, 960, 1200];
const SIZES = "(min-width: 1024px) 50vw, 100vw";

export default function MediaGallery({ images = [], videos = [], name }) {
  const items = [
    ...images.map((i) => ({ type: "image", src: i.url })),
    ...videos.map((v) => ({ type: "video", src: v.url, thumb: v.thumbnailUrl, title: v.title })),
  ];

  const trackRef = useRef(null);
  const thumbsRef = useRef(null);
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(null); // index of the open photo, or null
  const [zoom, setZoom] = useState({ on: false, x: 50, y: 50 });

  const total = items.length;
  const imageIndexes = items.map((it, i) => (it.type === "image" ? i : -1)).filter((i) => i >= 0);

  const goTo = (i) => {
    const el = trackRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(total - 1, i));
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setActive(next);
  };

  const onScroll = () => {
    const el = trackRef.current;
    if (el && el.clientWidth) setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  // Pause any video when the shopper moves to another slide
  useEffect(() => {
    trackRef.current?.querySelectorAll("video").forEach((v) => v.pause());
    thumbsRef.current?.children[active]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [active]);

  // Full-screen photo: Esc to close, arrow keys to browse
  useEffect(() => {
    if (lightbox === null) return undefined;
    const step = (dir) => {
      const pos = imageIndexes.indexOf(lightbox);
      setLightbox(imageIndexes[(pos + dir + imageIndexes.length) % imageIndexes.length]);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox]);

  if (total === 0) return <div className="aspect-[3/4] rounded-lg bg-cream/40" />;

  const onMove = (e) => {
    if (e.pointerType !== "mouse") return; // zoom-on-hover is for desktop only
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({ on: true, x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 });
  };

  const stepLightbox = (dir) => {
    const pos = imageIndexes.indexOf(lightbox);
    setLightbox(imageIndexes[(pos + dir + imageIndexes.length) % imageIndexes.length]);
  };

  return (
    <div>
      <div className="relative overflow-hidden rounded-lg border border-gold/30 bg-cream/40">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, i) => (
            <div key={i} className="aspect-[3/4] w-full shrink-0 snap-center snap-always overflow-hidden">
              {item.type === "image" ? (
                <button
                  type="button"
                  onClick={() => setLightbox(i)}
                  onPointerMove={onMove}
                  onPointerLeave={() => setZoom((z) => ({ ...z, on: false }))}
                  aria-label="View photo full screen"
                  className="h-full w-full cursor-zoom-in"
                >
                  <img
                    src={optimizedImage(item.src, 720)}
                    srcSet={srcSetFor(item.src, WIDTHS)}
                    sizes={SIZES}
                    alt={i === 0 ? name : `${name}, photo ${i + 1}`}
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    decoding="async"
                    draggable="false"
                    className={`h-full w-full object-cover transition-transform duration-200 ${
                      zoom.on && i === active ? "scale-[1.8]" : "scale-100"
                    }`}
                    style={{ transformOrigin: `${zoom.x}% ${zoom.y}%` }}
                  />
                </button>
              ) : (
                <VideoPlayer src={item.src} poster={item.thumb} className="h-full w-full bg-black object-contain" />
              )}
            </div>
          ))}
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Previous"
              className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-maroon shadow disabled:opacity-30 md:flex"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              disabled={active === total - 1}
              aria-label="Next"
              className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-maroon shadow disabled:opacity-30 md:flex"
            >
              <ChevronRight size={22} />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2.5 py-0.5 text-xs text-white">
              {active + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div ref={thumbsRef} className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {items.map((item, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={item.type === "video" ? "Show video" : `Show photo ${i + 1}`}
              className={`relative h-[72px] w-14 shrink-0 overflow-hidden rounded border-2 bg-cream/60 ${
                i === active ? "border-gold" : "border-transparent opacity-80"
              }`}
            >
              {item.type === "image" ? (
                <img src={optimizedImage(item.src, 160)} alt="" loading="lazy" className="h-full w-full object-cover" />
              ) : (
                <>
                  {item.thumb ? (
                    <img src={optimizedImage(item.thumb, 160)} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-maroon-dark" />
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

      {lightbox !== null && items[lightbox]?.type === "image" && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/95 p-3"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setLightbox(null)}
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center text-white"
          >
            <X size={28} />
          </button>
          {imageIndexes.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(-1);
                }}
                className="absolute left-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"
              >
                <ChevronLeft size={26} />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(1);
                }}
                className="absolute right-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"
              >
                <ChevronRight size={26} />
              </button>
            </>
          )}
          <img
            src={optimizedImage(items[lightbox].src, 1600)}
            alt={name}
            className="max-h-full max-w-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
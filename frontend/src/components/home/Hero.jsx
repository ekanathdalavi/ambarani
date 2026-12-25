import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import heroImg from "../../assets/ambarani_13.jpeg";
import { optimizedImage, orderedImages } from "../../utils/media";

const INTERVAL_MS = 3000;
const EMPTY = [];

export default function Hero({ products = EMPTY }) {
  const slides = useMemo(
    () => [
      { image: heroImg, bg: heroImg, alt: "Traditional jewellery worn with a Paithani saree", to: "/shop" },
      ...products
        .map((p) => {
          const url = orderedImages(p)[0]?.url;
          return (
            url && { image: optimizedImage(url, 1200), bg: optimizedImage(url, 80), alt: p.name, to: `/product/${p.slug}` }
          );
        })
        .filter(Boolean),
    ],
    [products]
  );

  const total = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  const current = index % total;

  const next = useCallback(() => setIndex((i) => (i + 1) % total), [total]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + total) % total), [total]);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || total < 2 || reduceMotion) return undefined;
    const id = setInterval(next, INTERVAL_MS);
    return () => clearInterval(id);
  }, [paused, next, total, index]);

  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) (diff > 0 ? next : prev)();
    setTouchStartX(null);
  };

  return (
    <section
      className="relative overflow-hidden bg-maroon-dark"
      aria-roledescription="carousel"
      aria-label="Featured jewellery"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative h-[70svh] max-h-[720px] min-h-[420px]">
        {slides.map((slide, i) => (
          <Link
            key={slide.image}
            to={slide.to}
            aria-hidden={i !== current}
            tabIndex={i === current ? 0 : -1}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === current ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <img
              src={slide.bg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
            />
            <img
              src={slide.image}
              alt={slide.alt}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              className="relative h-full w-full object-contain"
            />
          </Link>
        ))}
      </div>

      {total > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-maroon/70 text-cream transition hover:bg-maroon sm:flex"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-maroon/70 text-cream transition hover:bg-maroon sm:flex"
          >
            <ChevronRight size={22} />
          </button>

          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className="flex h-6 w-5 items-center justify-center"
              >
                <span className={`block h-2.5 rounded-full transition-all ${i === current ? "w-7 bg-gold" : "w-2.5 bg-cream/60"}`} />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
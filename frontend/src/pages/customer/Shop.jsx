import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ProductCard from "../../components/ProductCard";
import SectionHeading from "../../components/SectionHeading";
import { categories, getCategoryName, products } from "../../utils/sampleData";

const PAGE_SIZE = 8;

const sortOptions = [
  { value: "newest", label: "Newest arrivals" },
  { value: "popular", label: "Popularity" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const priceRanges = [
  { value: "0-1000", label: "Under ₹1,000", min: 0, max: 1000 },
  { value: "1000-1500", label: "₹1,000 – ₹1,500", min: 1000, max: 1500 },
  { value: "1500-2000", label: "₹1,500 – ₹2,000", min: 1500, max: 2000 },
  { value: "2000-up", label: "Above ₹2,000", min: 2000, max: Infinity },
];

function FilterOption({ type = "radio", checked, onChange, label }) {
  return (
    <li>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input type={type} checked={checked} onChange={onChange} className="accent-maroon" />
        {label}
      </label>
    </li>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const category = params.get("category") || "";
  const searchRaw = (params.get("search") || "").trim();
  const search = searchRaw.toLowerCase();
  const sort = params.get("sort") || "newest";
  const price = params.get("price") || "";
  const availability = params.get("availability") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);

  // Change one or more filters in the URL (and go back to page 1)
  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!("page" in changes)) next.delete("page");
    setParams(next);
  };

  const clearAll = () => setParams({});

  const filtered = useMemo(() => {
    const range = priceRanges.find((r) => r.value === price);

    const list = products.filter((p) => {
      if (category && p.category !== category) return false;
      if (availability === "in-stock" && p.stock <= 0) return false;
      if (range && !(p.price >= range.min && p.price < range.max)) return false;
      if (search) {
        const text = `${p.name} ${p.material} ${getCategoryName(p.category)}`.toLowerCase();
        if (!text.includes(search)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "popular":
          return b.soldCount - a.soldCount;
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });
  }, [category, availability, price, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const goToPage = (n) => {
    update({ page: String(n) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasFilters = category || searchRaw || price || availability;

  const filterPanel = (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 text-lg font-semibold text-maroon">Category</h3>
        <ul className="space-y-2">
          <FilterOption checked={!category} onChange={() => update({ category: "" })} label="All jewellery" />
          {categories.map((c) => (
            <FilterOption
              key={c.slug}
              checked={category === c.slug}
              onChange={() => update({ category: c.slug })}
              label={c.name}
            />
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold text-maroon">Price</h3>
        <ul className="space-y-2">
          <FilterOption checked={!price} onChange={() => update({ price: "" })} label="All prices" />
          {priceRanges.map((r) => (
            <FilterOption
              key={r.value}
              checked={price === r.value}
              onChange={() => update({ price: r.value })}
              label={r.label}
            />
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold text-maroon">Availability</h3>
        <ul>
          <FilterOption
            type="checkbox"
            checked={availability === "in-stock"}
            onChange={(e) => update({ availability: e.target.checked ? "in-stock" : "" })}
            label="In stock only"
          />
        </ul>
      </div>

      {hasFilters && (
        <Button variant="outline" onClick={clearAll} className="w-full">
          Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <Container className="py-12">
      <SectionHeading
        eyebrow="AMBARANI"
        title={category ? getCategoryName(category) : "Shop All Jewellery"}
      />

      {searchRaw && (
        <p className="mb-6 text-center text-sm text-charcoal/70">
          Results for “{searchRaw}”{" "}
          <button onClick={() => update({ search: "" })} className="ml-2 text-maroon underline">
            Clear search
          </button>
        </p>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-2 rounded-full border border-maroon/40 px-4 py-2 text-sm text-maroon lg:hidden"
          >
            {showFilters ? <X size={16} /> : <SlidersHorizontal size={16} />} Filters
          </button>
          <p className="text-sm text-charcoal/70">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <span className="text-charcoal/70">Sort by</span>
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value })}
            className="rounded-full border border-maroon/30 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className={`${showFilters ? "block" : "hidden"} lg:block`}>{filterPanel}</aside>

        <div>
          {visible.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-2xl text-maroon">No jewellery found</p>
              <p className="mt-2 text-sm text-charcoal/70">Try changing or clearing your filters.</p>
              <Button onClick={clearAll} className="mt-6">Clear all filters</Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3">
              {visible.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
              <Button
                variant="outline"
                className="px-4 py-1.5"
                disabled={currentPage === 1}
                onClick={() => goToPage(currentPage - 1)}
              >
                Previous
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => goToPage(n)}
                  aria-current={n === currentPage ? "page" : undefined}
                  className={`h-9 w-9 rounded-full text-sm transition ${
                    n === currentPage
                      ? "bg-maroon text-cream"
                      : "border border-maroon/30 text-maroon hover:bg-cream"
                  }`}
                >
                  {n}
                </button>
              ))}
              <Button
                variant="outline"
                className="px-4 py-1.5"
                disabled={currentPage === totalPages}
                onClick={() => goToPage(currentPage + 1)}
              >
                Next
              </Button>
            </nav>
          )}
        </div>
      </div>
    </Container>
  );
}
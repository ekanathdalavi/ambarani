
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import ProductCard from "../../components/ProductCard";
import { ProductGridSkeleton } from "../../components/ProductCardSkeleton";
import SectionHeading from "../../components/SectionHeading";
import Sheet from "../../components/Sheet";
import useApi from "../../hooks/useApi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import {
  getCategories,
  getCollections,
  getProducts,
} from "../../services/shopService";
import { PRICE_RANGES } from "../../utils/navigation";

const PAGE_SIZE = 12;
const GRID = "grid-cols-2 md:grid-cols-3 xl:grid-cols-4";

const SORTS = [
  { value: "newest", label: "Newest arrivals" },
  { value: "popular", label: "Popularity" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NUMBER = /^\d{1,8}(\.\d{1,2})?$/;

// Validate URL query parameters
function readQuery(params) {
  const slug = (name) => {
    const v = params.get(name) || "";
    return SLUG.test(v) ? v : "";
  };

  const num = (name) => {
    const v = params.get(name) || "";
    return NUMBER.test(v) ? v : "";
  };

  const sort = params.get("sort");

  return {
    search: (params.get("search") || "").trim().slice(0, 100),
    category: slug("category"),
    collection: slug("collection"),
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    availability:
      params.get("availability") === "in-stock" ? "in-stock" : "",
    sort: SORTS.some((s) => s.value === sort) ? sort : "newest",
    page: Math.max(1, parseInt(params.get("page"), 10) || 1),
  };
}

function Option({
  type = "radio",
  name,
  checked,
  onChange,
  children,
}) {
  return (
    <li>
      <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
        <input
          type={type}
          name={name}
          checked={checked}
          onChange={onChange}
          className="h-4 w-4 accent-maroon"
        />
        {children}
      </label>
    </li>
  );
}

function Group({ title, children }) {
  return (
    <fieldset>
      <legend className="mb-1 text-lg font-semibold text-maroon">
        {title}
      </legend>
      <ul>{children}</ul>
    </fieldset>
  );
}

function FilterPanel({
  id,
  q,
  categories,
  collections,
  activePrice,
  update,
  setPrice,
}) {
  return (
    <div className="space-y-6">
      <Group title="Category">
        <Option
          name={`${id}-cat`}
          checked={!q.category}
          onChange={() => update({ category: "" })}
        >
          All jewellery
        </Option>

        {categories.map((c) => (
          <Option
            key={c.slug}
            name={`${id}-cat`}
            checked={q.category === c.slug}
            onChange={() => update({ category: c.slug })}
          >
            {c.name}
          </Option>
        ))}
      </Group>

      {collections.length > 0 && (
        <Group title="Collection">
          <Option
            name={`${id}-col`}
            checked={!q.collection}
            onChange={() => update({ collection: "" })}
          >
            All collections
          </Option>

          {collections.map((c) => (
            <Option
              key={c.slug}
              name={`${id}-col`}
              checked={q.collection === c.slug}
              onChange={() => update({ collection: c.slug })}
            >
              {c.name}
            </Option>
          ))}
        </Group>
      )}

      <Group title="Price">
        <Option
          name={`${id}-price`}
          checked={!q.minPrice && !q.maxPrice}
          onChange={() => setPrice(null)}
        >
          Any price
        </Option>

        {PRICE_RANGES.map((r) => (
          <Option
            key={r.label}
            name={`${id}-price`}
            checked={activePrice === r}
            onChange={() => setPrice(r)}
          >
            {r.label}
          </Option>
        ))}
      </Group>

      <Group title="Availability">
        <Option
          type="checkbox"
          name={`${id}-stock`}
          checked={q.availability === "in-stock"}
          onChange={(e) =>
            update({
              availability: e.target.checked ? "in-stock" : "",
            })
          }
        >
          In stock only
        </Option>
      </Group>
    </div>
  );
}

function SearchBox({ initial, onSearch }) {
  const [value, setValue] = useState(initial);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(value.trim());
      }}
      className="relative mx-auto mb-6 max-w-xl"
    >
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search jewellery..."
        maxLength={100}
        className="w-full rounded-full border border-maroon/30 bg-white py-3 pl-5 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
      />

      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-maroon"
      >
        <Search size={18} />
      </button>
    </form>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [sheetOpen, setSheetOpen] = useState(false);

  const q = readQuery(params);

  const categories = useApi(getCategories, "categories");
  const collections = useApi(getCollections, "collections");

  const products = useApi(
    () => getProducts({ ...q, limit: PAGE_SIZE }),
    JSON.stringify(q)
  );

  const categoryList = categories.data ?? [];
  const collectionList = collections.data ?? [];

  const activeCategory = categoryList.find(
    (c) => c.slug === q.category
  );

  const activeCollection = collectionList.find(
    (c) => c.slug === q.collection
  );

  const activePrice = PRICE_RANGES.find(
    (r) => r.min === q.minPrice && r.max === q.maxPrice
  );

  const title =
    activeCollection?.name ||
    activeCategory?.name ||
    (q.search ? "Search Results" : "Shop All Jewellery");

  useDocumentTitle(title);

  const update = (changes) => {
    const next = new URLSearchParams(params);

    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        next.set(key, String(value));
      } else {
        next.delete(key);
      }
    });

    if (!("page" in changes)) {
      next.delete("page");
    }

    setParams(next);
  };

  const setPrice = (range) =>
    update({
      minPrice: range?.min || "",
      maxPrice: range?.max || "",
    });

  const chips = [
    q.category && {
      label: activeCategory?.name || q.category,
      clear: { category: "" },
    },
    q.collection && {
      label: activeCollection?.name || q.collection,
      clear: { collection: "" },
    },
    (q.minPrice || q.maxPrice) && {
      label: activePrice?.label || "Custom price",
      clear: { minPrice: "", maxPrice: "" },
    },
    q.availability && {
      label: "In stock only",
      clear: { availability: "" },
    },
    q.search && {
      label: `“${q.search}”`,
      clear: { search: "" },
    },
  ].filter(Boolean);

  const list = products.data?.products ?? [];
  const pagination = products.data?.pagination;

  const filterProps = {
    q,
    categories: categoryList,
    collections: collectionList,
    activePrice,
    update,
    setPrice,
  };

  const goToPage = (n) => {
    update({ page: n > 1 ? n : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Container className="py-8 md:py-12">
      <SectionHeading
        eyebrow="AMBARANI"
        title={title}
        subtitle={activeCollection?.description}
      />

      <SearchBox
        key={q.search}
        initial={q.search}
        onSearch={(value) => update({ search: value })}
      />

      <div className="mb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-maroon/40 px-5 text-sm text-maroon lg:hidden"
        >
          <SlidersHorizontal size={16} />
          Filters{chips.length > 0 && ` (${chips.length})`}
        </button>

        {pagination && (
          <p className="hidden text-sm text-charcoal/70 sm:block">
            {pagination.total} products
          </p>
        )}

        <label className="ml-auto flex items-center gap-2 text-sm">
          <span className="sr-only text-charcoal/70 sm:not-sr-only">
            Sort by
          </span>

          <select
            value={q.sort}
            onChange={(e) =>
              update({
                sort:
                  e.target.value === "newest"
                    ? ""
                    : e.target.value,
              })
            }
            className="min-h-11 rounded-full border border-maroon/30 bg-white px-4 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {chips.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => update(chip.clear)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-cream px-3.5 text-xs text-maroon"
            >
              {chip.label}
              <X size={14} />
            </button>
          ))}

          <button
            type="button"
            onClick={() => setParams({})}
            className="px-2 text-xs text-maroon underline"
          >
            Clear all
          </button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <FilterPanel id="side" {...filterProps} />
        </aside>

        <div className="min-w-0">
          {products.error ? (
            <ErrorState
              message={products.error}
              onRetry={products.retry}
            />
          ) : !products.data ? (
            <ProductGridSkeleton
              count={8}
              className={GRID}
            />
          ) : list.length === 0 ? (
            <div className="py-16 text-center">
              {activeCategory && chips.length === 1 ? (
                <>
                  <p className="text-2xl text-maroon">
                    New {activeCategory.name.toLowerCase()} are coming soon
                  </p>

                  <p className="mt-2 text-sm text-charcoal/70">
                    We are adding new pieces. Meanwhile, explore
                    the rest of our jewellery.
                  </p>

                  <Button to="/shop" className="mt-6">
                    View all jewellery
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-2xl text-maroon">
                    No jewellery found
                  </p>

                  <p className="mt-2 text-sm text-charcoal/70">
                    Try changing or clearing your filters.
                  </p>

                  <Button
                    onClick={() => setParams({})}
                    className="mt-6"
                  >
                    Clear all filters
                  </Button>
                </>
              )}
            </div>
          ) : (
            <div
              className={`grid gap-3 transition-opacity sm:gap-6 ${GRID} ${
                products.loading ? "opacity-60" : ""
              }`}
            >
              {list.map((p, i) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  priority={i < 2}
                />
              ))}
            </div>
          )}

          {pagination &&
            pagination.totalPages > 1 &&
            !products.error && (
              <nav
                className="mt-10 flex items-center justify-center gap-3"
                aria-label="Pagination"
              >
                <Button
                  variant="outline"
                  className="min-h-11 px-5"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    goToPage(pagination.page - 1)
                  }
                >
                  Previous
                </Button>

                <span className="text-sm text-charcoal/70">
                  Page {pagination.page} of{" "}
                  {pagination.totalPages}
                </span>

                <Button
                  variant="outline"
                  className="min-h-11 px-5"
                  disabled={
                    pagination.page >= pagination.totalPages
                  }
                  onClick={() =>
                    goToPage(pagination.page + 1)
                  }
                >
                  Next
                </Button>
              </nav>
            )}
        </div>
      </div>

      {sheetOpen && (
        <Sheet
          title="Filters"
          onClose={() => setSheetOpen(false)}
          footer={
            <div className="flex items-center gap-3">
              {chips.length > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setParams({})}
                >
                  Clear
                </Button>
              )}

              <Button
                className="flex-1 py-3"
                onClick={() => setSheetOpen(false)}
              >
                {pagination
                  ? `Show ${pagination.total} products`
                  : "Show products"}
              </Button>
            </div>
          }
        >
          <FilterPanel id="sheet" {...filterProps} />
        </Sheet>
      )}
    </Container>
  );
}

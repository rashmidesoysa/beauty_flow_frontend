import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { FaFilter, FaTimes } from "react-icons/fa";
import { shopService } from "../api/shop";
import { useAsync } from "../hooks/useAsync";
import ProductCard from "../components/shop/ProductCard";
import { Spinner, EmptyState, Pagination, inputClass } from "../components/ui/Kit";

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price_low", label: "Price: low to high" },
  { value: "price_high", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "name", label: "Name A–Z" },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState(params.get("search") || "");

  const filters = useMemo(
    () => ({
      search: params.get("search") || "",
      category: params.get("category") || "",
      brand: params.get("brand") || "",
      min_price: params.get("min_price") || "",
      max_price: params.get("max_price") || "",
      in_stock: params.get("in_stock") || "",
      sort: params.get("sort") || "newest",
      page: params.get("page") || "1",
    }),
    [params],
  );

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === "" || value === null || value === undefined) next.delete(key);
    else next.set(key, value);
    if (key !== "page") next.delete("page");
    setParams(next);
  };

  useEffect(() => {
    Promise.all([shopService.getCategories(), shopService.getBrands()])
      .then(([c, b]) => {
        setCategories(c.data.data || []);
        setBrands(b.data.data || []);
      })
      .catch(() => {});
  }, []);

  // Keep the search box in step with the URL (e.g. navbar search) without an effect.
  const [syncedSearch, setSyncedSearch] = useState(filters.search);
  if (syncedSearch !== filters.search) {
    setSyncedSearch(filters.search);
    setSearchInput(filters.search);
  }

  const itemsRes = useAsync(() => shopService.getItems({ ...filters, per_page: 12 }).then((r) => r.data), [filters]);
  const loading = itemsRes.loading;
  const items = itemsRes.data?.data || [];
  const meta = itemsRes.data?.meta || null;
  const error = itemsRes.error ? "We couldn't load products. Please try again." : null;

  const active = [
    filters.search && { key: "search", label: `“${filters.search}”` },
    filters.category && { key: "category", label: categories.find((c) => String(c.id) === filters.category)?.name || "Category" },
    filters.brand && { key: "brand", label: brands.find((b) => String(b.id) === filters.brand)?.name || "Brand" },
    filters.min_price && { key: "min_price", label: `From ${filters.min_price}` },
    filters.max_price && { key: "max_price", label: `Up to ${filters.max_price}` },
    filters.in_stock && { key: "in_stock", label: "In stock" },
  ].filter(Boolean);

  const sidebar = (
    <div className="space-y-6">
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.22em] text-gray-900 mb-3">Category</h3>
        <ul className="space-y-1 text-sm">
          <li>
            <button onClick={() => setFilter("category", "")} className={`w-full text-left px-3 py-2 rounded-full transition ${!filters.category ? "bg-ink text-white" : "hover:bg-blush"}`}>All products</button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button onClick={() => setFilter("category", String(c.id))} className={`w-full flex justify-between px-3 py-2 rounded-full transition ${filters.category === String(c.id) ? "bg-ink text-white" : "hover:bg-blush"}`}>
                <span>{c.name}</span>
                <span className="opacity-60">{c.items_count}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <label htmlFor="brand" className="text-[11px] uppercase tracking-[0.22em] text-gray-900 mb-3 block">Brand</label>
        <select id="brand" className={inputClass} value={filters.brand} onChange={(e) => setFilter("brand", e.target.value)}>
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.22em] text-gray-900 mb-3">Price range</h3>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const next = new URLSearchParams(params);
            ["min_price", "max_price"].forEach((k) => (f.get(k) ? next.set(k, f.get(k)) : next.delete(k)));
            next.delete("page");
            setParams(next);
          }}
        >
          <input name="min_price" type="number" min="0" defaultValue={filters.min_price} placeholder="Min" aria-label="Minimum price" className={inputClass} />
          <input name="max_price" type="number" min="0" defaultValue={filters.max_price} placeholder="Max" aria-label="Maximum price" className={inputClass} />
          <button className="px-4 bg-ink text-white rounded-full text-sm hover:bg-purple-800">Go</button>
        </form>
      </div>
      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" checked={!!filters.in_stock} onChange={(e) => setFilter("in_stock", e.target.checked ? "1" : "")} className="accent-pink-600" />
        In stock only
      </label>
    </div>
  );

  return (
    <div className="pt-36 pb-20 bg-cream min-h-screen">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
          <div>
            <p className="eyebrow mb-2">The collection</p>
            <h1 className="text-5xl font-semibold text-ink">Shop</h1>
            <p className="text-gray-500 mt-1 font-light">{meta ? `${meta.total} beautiful products` : "Discover our beauty collection"}</p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <form className="flex-1 md:flex-none"
              onSubmit={(e) => {
                e.preventDefault();
                setFilter("search", searchInput.trim());
              }}
              role="search"
            >
              <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search…" aria-label="Search the shop" className={`${inputClass} w-full md:w-48`} />
            </form>
            <select aria-label="Sort products" value={filters.sort} onChange={(e) => setFilter("sort", e.target.value)} className={`${inputClass} w-36 md:w-48`}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <button className="md:hidden px-3.5 border border-gray-200 bg-white rounded-full" onClick={() => setShowFilters(true)} aria-label="Show filters"><FaFilter /></button>
          </div>
        </div>

        {active.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {active.map((f) => (
              <button key={f.key} onClick={() => setFilter(f.key, "")} className="flex items-center gap-2 bg-blush text-pink-800 text-sm px-3.5 py-1.5 rounded-full border border-pink-200">
                {f.label} <FaTimes size={10} />
              </button>
            ))}
            <button onClick={() => setParams(new URLSearchParams())} className="text-sm text-gray-500 underline">Clear all</button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <aside className="hidden md:block bg-white rounded-3xl shadow-soft border border-gray-100 p-6 h-fit sticky top-28">{sidebar}</aside>
          <section className="md:col-span-3">
            {loading ? (
              <Spinner />
            ) : error ? (
              <EmptyState title="Something went wrong" message={error} />
            ) : items.length === 0 ? (
              <EmptyState title="No products found" message="Try a different search or clear your filters." />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
                  {items.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
                <Pagination meta={meta} onPage={(p) => setFilter("page", String(p))} />
              </>
            )}
          </section>
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setShowFilters(false)}>
          <div className="absolute right-0 top-0 h-full w-80 bg-white p-6 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between mb-4">
              <h2 className="font-semibold">Filters</h2>
              <button onClick={() => setShowFilters(false)} aria-label="Close filters"><FaTimes /></button>
            </div>
            {sidebar}
          </div>
        </div>
      )}
    </div>
  );
}

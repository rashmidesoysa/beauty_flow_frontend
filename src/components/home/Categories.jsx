import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { shopService } from "../../api/shop";

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;
const PHOTOS = [
  img("photo-1512496015851-a90fb38f96ca"),
  img("photo-1556228720-195a672e8a03"),
  img("photo-1586495777744-4413f21062fa"),
  img("photo-1522335789203-aabd1fc54bc9"),
];
const FALLBACK = [{ name: "Makeup" }, { name: "Skincare" }, { name: "Lips" }, { name: "Foundation" }];

export default function Categories() {
  const [categories, setCategories] = useState(FALLBACK);

  useEffect(() => {
    shopService
      .getCategories()
      .then((r) => {
        const list = (r.data.data || []).slice(0, 4);
        if (list.length) setCategories(list);
      })
      .catch(() => {});
  }, []);

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="eyebrow mb-3">Shop by category</p>
            <h2 className="text-4xl md:text-5xl font-semibold text-ink">Find your ritual</h2>
          </div>
          <Link to="/shop" className="text-sm uppercase tracking-[0.18em] text-gray-700 hover:text-pink-700 inline-flex items-center gap-2">
            All categories <FaArrowRight size={11} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((c, i) => (
            <Link
              key={c.id ?? c.name}
              to={c.id ? `/shop?category=${c.id}` : "/shop"}
              className="group relative aspect-[3/4] rounded-[2rem] overflow-hidden shadow-soft"
            >
              <img src={PHOTOS[i % PHOTOS.length]} alt={c.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                <h3 className="font-display text-2xl md:text-3xl font-semibold">{c.name}</h3>
                <p className="text-[11px] uppercase tracking-[0.2em] text-white/75 mt-1 flex items-center gap-2">
                  {c.items_count != null ? `${c.items_count} products` : "Explore"}
                  <FaArrowRight size={9} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

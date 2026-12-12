import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { shopService } from "../../api/shop";
import { useAsync } from "../../hooks/useAsync";
import ProductCard from "../shop/ProductCard";
import { Spinner } from "../ui/Kit";

export default function FeaturedProducts() {
  const res = useAsync(() => shopService.getItems({ sort: "rating", per_page: 4 }).then((r) => r.data.data || []), []);
  const items = res.data || [];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="eyebrow mb-3">Most loved</p>
          <h2 className="text-4xl md:text-5xl font-semibold text-ink">Bestsellers of the season</h2>
          <p className="text-gray-500 max-w-xl mx-auto mt-4 font-light">The products our customers rate highest, restocked with fresh batches.</p>
        </div>

        {res.loading ? (
          <Spinner />
        ) : items.length === 0 ? (
          <p className="text-center text-gray-500">New arrivals are on their way. Check back soon.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link to="/shop" className="group inline-flex items-center gap-3 border border-ink text-ink px-8 py-3.5 rounded-full text-sm uppercase tracking-[0.18em] hover:bg-ink hover:text-white transition">
            View all products <FaArrowRight size={11} className="group-hover:translate-x-1 transition" />
          </Link>
        </div>
      </div>
    </section>
  );
}

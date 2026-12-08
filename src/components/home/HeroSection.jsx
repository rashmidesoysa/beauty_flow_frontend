import { Link } from "react-router-dom";
import { FaArrowRight, FaLeaf, FaStar, FaTruck } from "react-icons/fa";

const img = (id, w = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blush via-cream to-cream pt-36 pb-20 lg:pb-28">
      {/* soft decorative blobs */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-[28rem] h-[28rem] rounded-full bg-pink-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 -left-32 w-96 h-96 rounded-full bg-purple-200/40 blur-3xl" />

      <div className="container mx-auto px-4 relative grid lg:grid-cols-2 gap-14 items-center">
        <div className="animate-fade-up">
          <p className="eyebrow mb-5">New season · Glow collection</p>
          <h1 className="text-5xl md:text-7xl font-semibold text-ink leading-[1.02]">
            Beauty that feels
            <span className="block italic text-pink-600">like you.</span>
          </h1>
          <p className="mt-6 text-lg text-gray-600 max-w-lg font-light leading-relaxed">
            Curated skincare, makeup and fragrance from brands you trust. Fresh stock, gently handled, and delivered to your
            door with cash on delivery.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/shop"
              className="group inline-flex items-center gap-3 bg-ink text-white pl-7 pr-6 py-3.5 rounded-full text-sm uppercase tracking-[0.18em] shadow-lift hover:bg-purple-800 transition"
            >
              Shop the collection
              <FaArrowRight className="group-hover:translate-x-1 transition" size={12} />
            </Link>
            <Link to="/shop?sort=rating" className="text-sm uppercase tracking-[0.18em] text-gray-700 border-b border-gray-400 pb-1 hover:text-pink-700 hover:border-pink-600 transition">
              Bestsellers
            </Link>
          </div>

          <dl className="mt-12 grid grid-cols-3 max-w-md divide-x divide-gray-200 text-center">
            {[
              ["100%", "Authentic"],
              ["FEFO", "Fresh stock"],
              ["COD", "Pay on delivery"],
            ].map(([v, l]) => (
              <div key={l} className="px-2">
                <dt className="font-display text-3xl font-semibold text-ink">{v}</dt>
                <dd className="text-[11px] uppercase tracking-[0.18em] text-gray-500 mt-1">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none animate-fade-up [animation-delay:150ms]">
          <div className="relative aspect-[4/5] lg:ml-auto lg:w-[85%] rounded-t-full rounded-b-[2.5rem] overflow-hidden shadow-lift ring-8 ring-white/70">
            <img src={img("photo-1596462502278-27bfdc403348", 1000)} alt="Curated beauty products" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/30 to-transparent" />
          </div>

          <div className="absolute -left-2 md:-left-6 top-1/3 bg-white/95 backdrop-blur rounded-2xl shadow-lift p-3 pr-5 flex items-center gap-3">
            <img src={img("photo-1556228720-195a672e8a03", 160)} alt="" className="w-14 h-14 rounded-xl object-cover" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">Loved by customers</p>
              <p className="flex items-center gap-1 text-gold text-xs mt-1">
                {[...Array(5)].map((_, i) => <FaStar key={i} />)}
                <span className="text-gray-700 ml-1">4.9</span>
              </p>
            </div>
          </div>

          <div className="absolute -right-2 bottom-10 bg-ink text-white rounded-2xl shadow-lift px-5 py-4 flex items-center gap-3">
            <FaLeaf className="text-pink-300" />
            <div>
              <p className="font-display text-lg leading-none">Clean &amp; kind</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/60 mt-1">Cruelty-free picks</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 relative mt-16">
        <div className="grid sm:grid-cols-3 gap-4 bg-white/70 backdrop-blur rounded-3xl border border-white shadow-soft p-5">
          {[
            [FaTruck, "Island-wide delivery", "Fast, tracked and carefully packed"],
            [FaLeaf, "Freshness guaranteed", "Earliest-expiry stock ships first"],
            [FaStar, "Genuine brands", "Sourced from approved suppliers"],
          ].map(([Icon, t, d]) => (
            <div key={t} className="flex items-center gap-4 px-2">
              <span className="w-11 h-11 rounded-full bg-blush text-pink-600 flex items-center justify-center shrink-0"><Icon /></span>
              <div>
                <p className="font-medium text-gray-900 text-sm">{t}</p>
                <p className="text-xs text-gray-500">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

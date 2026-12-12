import { Link } from "react-router-dom";
import { FaLeaf, FaHandHoldingHeart, FaGem, FaRecycle, FaArrowRight } from "react-icons/fa";
import { PageHero } from "../components/store/StoreUI";

const values = [
  { icon: FaLeaf, title: "Natural ingredients", text: "Organic essential oils, Aloe Vera, virgin coconut oil, Indian Ocean salts and Ceylon spices." },
  { icon: FaHandHoldingHeart, title: "Kind by design", text: "Against animal testing and child labour. Alcohol-free, with no ingredients of animal origin." },
  { icon: FaGem, title: "Ayurveda luxury", text: "Royal rituals of relaxation and healing, reimagined with contemporary design." },
  { icon: FaRecycle, title: "Responsible", text: "Environmentally friendly products and close, long-term relationships with our partners." },
];

const range = ["Treatment oils", "Massage balms", "Bath oils", "Essential oils", "Cleansing bars", "Exfoliating bars", "Shower gels", "Body scrubs", "Body packs", "Milk baths", "Body lotions", "Moisturising balms", "Body mist", "Foot care", "Herbal compresses"];

export default function About() {
  return (
    <div className="bg-cream">
      <PageHero eyebrow="Our story" title={<>Rituals from the <span className="italic text-pink-600">teardrop isle</span></>} subtitle="Ayurveda wisdom, fine natural ingredients and contemporary design, from Ceylon to your door." crumbs={[{ label: "About" }]} />

      {/* Story */}
      <section className="container mx-auto px-4 py-16 grid lg:grid-cols-2 gap-12 items-center">
        <div className="grid grid-cols-2 gap-4">
          <img src="/images/about.png" alt="Beauty Flow skincare" className="col-span-2 w-full aspect-[16/10] object-cover rounded-[2rem] shadow-lift" />
          <img src="/images/second.png" alt="Beauty Flow store shelves" className="w-full aspect-square object-cover rounded-[1.5rem] shadow-soft" />
          <img src="/images/third.png" alt="Beauty Flow makeup" className="w-full aspect-square object-cover rounded-[1.5rem] shadow-soft" />
        </div>
        <div>
          <p className="eyebrow mb-3">Who we are</p>
          <h2 className="text-4xl md:text-5xl font-semibold text-ink leading-tight">Well-being, drawn from age-old wisdom</h2>
          <div className="mt-6 space-y-4 text-gray-600 font-light leading-relaxed">
            <p>
              From the teardrop isle of Ceylon, an exotic paradise in the heart of the Indian Ocean, come natural well-being rituals
              drawn from holistic practices deeply rooted in the culture of the island.
            </p>
            <p>
              Derived from the royal relaxation, rejuvenation and healing rituals of Ayurveda, once practised in the grand palaces of
              Ceylon, Beauty Flow brings you treasured formulae to hydrate, treat, purify and soothe your body, mind and soul.
            </p>
            <p>
              Our range is the result of nearly 50 years of expertise in natural health and beauty. Precise production and quality
              assurance combine traditional herbal knowledge with modern dermatological science.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-3 gap-4 max-w-md">
            {[["50", "Years of expertise"], ["100%", "Alcohol-free"], ["0", "Animal testing"]].map(([v, l]) => (
              <div key={l} className="bg-white rounded-2xl border border-gray-100 shadow-soft p-4 text-center">
                <p className="font-display text-3xl font-semibold text-ink">{v}</p>
                <p className="text-[10px] uppercase tracking-[0.16em] text-gray-500 mt-1">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="eyebrow mb-3">What we stand for</p>
            <h2 className="text-4xl md:text-5xl font-semibold text-ink">Beauty with a conscience</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-[1.75rem] bg-cream border border-gray-100 p-7 hover:-translate-y-1 hover:shadow-lift transition duration-300">
                <span className="w-12 h-12 rounded-full bg-blush text-pink-600 flex items-center justify-center mb-5"><Icon /></span>
                <h3 className="font-display text-2xl font-semibold text-ink">{title}</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Range */}
      <section className="container mx-auto px-4 py-16">
        <div className="rounded-[2.5rem] bg-blush/70 p-8 md:p-14 grid lg:grid-cols-3 gap-10 items-center">
          <div>
            <p className="eyebrow mb-3">The range</p>
            <h2 className="text-4xl font-semibold text-ink leading-tight">Something for every ritual</h2>
            <p className="text-gray-600 font-light mt-3">Formulated only with the finest natural ingredients from our tropical island home.</p>
          </div>
          <ul className="lg:col-span-2 flex flex-wrap gap-2.5">
            {range.map((r) => (
              <li key={r} className="bg-white rounded-full px-4 py-2 text-sm text-gray-700 border border-white shadow-soft">{r}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 pb-20">
        <div className="rounded-[2.5rem] bg-ink text-white p-10 md:p-14 text-center">
          <h2 className="text-4xl md:text-5xl font-semibold">Find your <span className="italic text-pink-300">ritual</span></h2>
          <p className="text-white/70 font-light mt-3 max-w-lg mx-auto">Explore the collection or talk to us. We're happy to help you choose.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="inline-flex items-center gap-2 bg-pink-300 text-ink px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] hover:bg-white transition">Shop the collection <FaArrowRight size={10} /></Link>
            <Link to="/contact" className="inline-flex items-center gap-2 border border-white/30 text-white px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] hover:text-pink-300 hover:border-pink-300 transition">Contact us</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

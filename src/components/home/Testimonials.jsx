import { FaStar, FaQuoteLeft } from "react-icons/fa";

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Beauty Enthusiast",
    rating: 5,
    text: "Absolutely love the quality of products! My skin has never looked better. Highly recommend!",
    image: "https://randomuser.me/api/portraits/women/1.jpg",
  },
  {
    name: "Emily Chen",
    role: "Makeup Artist",
    rating: 5,
    text: "As a professional makeup artist, I trust Beauty Flow for the best quality products.",
    image: "https://randomuser.me/api/portraits/women/2.jpg",
  },
  {
    name: "Jessica Williams",
    role: "Regular Customer",
    rating: 5,
    text: "Fast shipping and amazing customer service. Will definitely shop again!",
    image: "https://randomuser.me/api/portraits/women/3.jpg",
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 bg-blush/60">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="eyebrow mb-3">Kind words</p>
          <h2 className="text-4xl md:text-5xl font-semibold text-ink">Our community, glowing</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <figure key={t.name} className="bg-white rounded-[2rem] p-8 shadow-soft hover:shadow-lift hover:-translate-y-1 transition duration-300 flex flex-col">
              <FaQuoteLeft className="text-pink-200 text-2xl mb-5" />
              <blockquote className="font-display text-xl leading-snug text-gray-800 flex-1">{t.text}</blockquote>
              <div className="flex gap-1 my-5 text-gold text-xs">
                {[...Array(t.rating)].map((_, i) => (
                  <FaStar key={i} />
                ))}
              </div>
              <figcaption className="flex items-center gap-3 pt-5 border-t border-gray-100">
                <img src={t.image} alt={t.name} loading="lazy" className="w-11 h-11 rounded-full object-cover ring-2 ring-pink-100" />
                <div>
                  <p className="font-medium text-gray-900 text-sm">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

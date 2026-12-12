import { Link } from "react-router-dom";
import { FaFacebookF, FaInstagram, FaTiktok, FaYoutube, FaMapMarkerAlt, FaPhone, FaEnvelope, FaMoneyBillWave } from "react-icons/fa";

const columns = [
  {
    title: "Shop",
    links: [
      ["All products", "/shop"],
      ["Bestsellers", "/shop?sort=rating"],
      ["New arrivals", "/shop?sort=newest"],
      ["In stock", "/shop?in_stock=1"],
    ],
  },
  {
    title: "Help",
    links: [
      ["Track my order", "/account/orders"],
      ["My wishlist", "/account/wishlist"],
      ["Contact us", "/contact"],
      ["About Beauty Flow", "/about"],
    ],
  },
];

const socials = [
  [FaInstagram, "Instagram"],
  [FaFacebookF, "Facebook"],
  [FaTiktok, "TikTok"],
  [FaYoutube, "YouTube"],
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white/80">
      <div className="container mx-auto px-4 pt-16">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10 pb-12">
          <div className="col-span-2 lg:col-span-4">
            <p className="font-display text-3xl font-semibold text-white">Beauty Flow</p>
            <p className="text-[10px] tracking-[0.35em] uppercase text-pink-300 mt-1">Cosmetics &amp; Care</p>
            <p className="text-sm text-white/60 mt-5 max-w-xs font-light leading-relaxed">
              Premium beauty, honestly sourced and freshly stocked. Skincare, makeup and fragrance delivered across Sri Lanka.
            </p>
            <div className="flex gap-2.5 mt-6">
              {socials.map(([Icon, name]) => (
                <a key={name} href="#" aria-label={name} className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center hover:bg-pink-300 hover:text-ink hover:border-pink-300 transition">
                  <Icon size={13} />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <h3 className="text-[11px] uppercase tracking-[0.25em] text-white mb-5">{col.title}</h3>
              <ul className="space-y-3 text-sm">
                {col.links.map(([label, to]) => (
                  <li key={label}>
                    <Link to={to} className="text-white/60 hover:text-pink-300 transition">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 lg:col-span-4">
            <h3 className="text-[11px] uppercase tracking-[0.25em] text-white mb-5">Visit &amp; contact</h3>
            <ul className="space-y-3 text-sm text-white/60">
              <li className="flex items-center gap-3"><FaMapMarkerAlt className="text-pink-300" /> 45 Keselwatta Street, Colombo 03</li>
              <li className="flex items-center gap-3"><FaPhone className="text-pink-300" /> +94 70 162 8966</li>
              <li className="flex items-center gap-3"><FaEnvelope className="text-pink-300" /> info@beautyflow.com</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 py-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-white/50">
          <p>&copy; {year} Beauty Flow. All rights reserved.</p>
          <p className="flex items-center gap-2"><FaMoneyBillWave className="text-pink-300" /> Cash on delivery, island-wide</p>
        </div>
      </div>
    </footer>
  );
}

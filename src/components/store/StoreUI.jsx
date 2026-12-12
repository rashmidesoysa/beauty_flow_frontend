import { Link } from "react-router-dom";
import { FaCheck } from "react-icons/fa";
import { getImageUrl } from "../../utils/helpers";

/** Soft blush banner used at the top of every inner storefront page. */
export function PageHero({ eyebrow, title, subtitle, crumbs = [], children, compact = false }) {
  return (
    <section className={`relative overflow-hidden bg-gradient-to-b from-blush via-blush/50 to-cream ${compact ? "pt-32 pb-8" : "pt-36 pb-12"}`}>
      <div className="pointer-events-none absolute -top-24 -right-20 w-96 h-96 rounded-full bg-pink-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-purple-200/30 blur-3xl" />
      <div className="container mx-auto px-4 relative">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[0.18em] text-gray-500 mb-4 flex flex-wrap gap-2">
            <Link to="/" className="hover:text-pink-700">Home</Link>
            {crumbs.map((c) => (
              <span key={c.label} className="flex gap-2">
                <span aria-hidden>/</span>
                {c.to ? <Link to={c.to} className="hover:text-pink-700">{c.label}</Link> : <span className="text-gray-800">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div className="max-w-2xl">
            {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
            <h1 className="text-4xl md:text-6xl font-semibold text-ink leading-[1.05]">{title}</h1>
            {subtitle && <p className="text-gray-600 mt-3 font-light md:text-lg">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}

/** White rounded panel with an optional serif heading and action slot. */
export function SectionCard({ title, subtitle, action, children, className = "", padded = true }) {
  return (
    <section className={`bg-white rounded-[1.75rem] border border-gray-100 shadow-soft ${padded ? "p-6 md:p-8" : "overflow-hidden"} ${className}`}>
      {(title || action) && (
        <div className={`flex items-start justify-between gap-4 ${padded ? "mb-5" : "px-6 md:px-8 pt-6 md:pt-8 pb-4"}`}>
          <div>
            {title && <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>}
            {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Product image, or an on-brand monogram when the product has none. */
export function Thumb({ src, name, className = "w-20 h-24" }) {
  const url = getImageUrl(src);
  return url ? (
    <img src={url} alt={name} className={`${className} object-cover rounded-2xl bg-blush shrink-0`} />
  ) : (
    <span className={`${className} rounded-2xl bg-gradient-to-br from-blush via-pink-100 to-purple-100 flex items-center justify-center font-display italic text-2xl text-pink-500 shrink-0`} aria-hidden>
      {name?.charAt(0)}
    </span>
  );
}

const STEPS = ["Bag", "Delivery", "Confirmation"];

/** Bag → Delivery → Confirmation progress indicator. */
export function CheckoutSteps({ current = 0 }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3 text-[11px] uppercase tracking-[0.16em]" aria-label="Checkout progress">
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-2 sm:gap-3">
          <span className={`flex items-center gap-2 ${i <= current ? "text-ink" : "text-gray-400"}`}>
            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${i < current ? "bg-pink-600 text-white" : i === current ? "bg-ink text-white" : "bg-white border border-gray-300"}`}>
              {i < current ? <FaCheck size={10} /> : i + 1}
            </span>
            <span className="hidden sm:inline">{s}</span>
          </span>
          {i < STEPS.length - 1 && <span className={`w-6 sm:w-10 h-px ${i < current ? "bg-pink-400" : "bg-gray-300"}`} />}
        </li>
      ))}
    </ol>
  );
}

export const pillPrimary =
  "inline-flex items-center justify-center gap-2 bg-ink text-white px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] shadow-soft hover:bg-purple-800 transition disabled:bg-gray-300 disabled:shadow-none disabled:cursor-not-allowed";
export const pillOutline =
  "inline-flex items-center justify-center gap-2 border border-gray-300 bg-white text-gray-800 px-7 py-3.5 rounded-full text-xs uppercase tracking-[0.18em] hover:border-pink-400 hover:text-pink-700 transition";

/** Split-screen frame for customer login and registration. */
export function AuthShell({ quote, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-cream">
      <aside className="relative hidden lg:block overflow-hidden">
        <img src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=80" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/10" />
        <Link to="/" className="absolute top-8 left-10 flex items-center gap-3 text-white">
          <span className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 via-pink-500 to-purple-700 flex items-center justify-center font-display">BF</span>
          <span className="font-display text-2xl font-semibold">Beauty Flow</span>
        </Link>
        <div className="absolute bottom-12 left-10 right-10 text-white">
          <p className="font-display text-4xl xl:text-5xl leading-tight">{quote}</p>
          <p className="text-[11px] uppercase tracking-[0.28em] text-pink-200 mt-4">Cosmetics &amp; care · Cash on delivery</p>
        </div>
      </aside>
      <main className="relative flex flex-col items-center justify-center px-4 py-10 bg-gradient-to-br from-blush via-cream to-purple-50 lg:bg-none">
        <Link to="/shop" className="self-start lg:absolute lg:top-8 lg:left-10 mb-6 lg:mb-0 text-[11px] uppercase tracking-[0.18em] text-gray-500 hover:text-pink-700">← Back to shop</Link>
        {children}
      </main>
    </div>
  );
}

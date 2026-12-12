import { FaSpinner, FaInbox, FaChevronLeft, FaChevronRight, FaTimes, FaStar, FaRegStar } from "react-icons/fa";
import { ORDER_STATUS_STYLES, STOCK_STATUS_STYLES, humanize } from "../../utils/format";

export function Spinner({ className = "", label = "Loading" }) {
  return (
    <div className={`flex items-center justify-center py-12 ${className}`} role="status" aria-label={label}>
      <FaSpinner className="animate-spin text-pink-500 text-3xl" />
    </div>
  );
}

export function EmptyState({ title = "Nothing here yet", message, action }) {
  return (
    <div className="text-center py-14 bg-white/70 rounded-2xl border border-dashed border-pink-200">
      <span className="mx-auto mb-3 w-14 h-14 rounded-full bg-blush flex items-center justify-center"><FaInbox className="text-2xl text-pink-400" /></span>
      <p className="font-display text-xl font-semibold text-gray-800">{title}</p>
      {message && <p className="text-sm text-gray-500 mt-1">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Badge({ children, className = "" }) {
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${className}`}>{children}</span>;
}

export function OrderStatusBadge({ status }) {
  return <Badge className={ORDER_STATUS_STYLES[status] || "bg-gray-100 text-gray-700"}>{humanize(status)}</Badge>;
}

export function StockBadge({ status }) {
  if (!status) return null;
  return <Badge className={STOCK_STATUS_STYLES[status] || "bg-gray-100 text-gray-700"}>{humanize(status)}</Badge>;
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-3xl font-semibold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
      <span>
        Page {meta.current_page} of {meta.last_page} · {meta.total} records
      </span>
      <div className="flex gap-2">
        <button
          className="w-9 h-9 flex items-center justify-center border border-gray-200 bg-white rounded-full disabled:opacity-40 hover:border-pink-300 hover:text-pink-700 transition"
          disabled={meta.current_page <= 1}
          onClick={() => onPage(meta.current_page - 1)}
          aria-label="Previous page"
        >
          <FaChevronLeft />
        </button>
        <button
          className="w-9 h-9 flex items-center justify-center border border-gray-200 bg-white rounded-full disabled:opacity-40 hover:border-pink-300 hover:text-pink-700 transition"
          disabled={meta.current_page >= meta.last_page}
          onClick={() => onPage(meta.current_page + 1)}
          aria-label="Next page"
        >
          <FaChevronRight />
        </button>
      </div>
    </div>
  );
}

export function Modal({ open, title, onClose, children, wide = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`bg-white rounded-3xl shadow-lift w-full ${wide ? "max-w-4xl" : "max-w-lg"} max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" aria-label="Close">
            <FaTimes />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function StatTile({ label, value, icon: Icon, tone = "pink", hint }) {
  const tones = {
    pink: "bg-pink-100 text-pink-700",
    purple: "bg-purple-100 text-purple-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-600",
    blue: "bg-sky-50 text-sky-700",
  };
  return (
    <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-5 flex items-center justify-between">
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-gray-500">{label}</p>
        <p className="font-display text-3xl font-semibold text-gray-900 mt-1">{value}</p>
        {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
      </div>
      {Icon && (
        <div className={`${tones[tone]} p-3.5 rounded-2xl`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}

export const inputClass =
  "w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-400 transition";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 bg-ink text-white px-5 py-2.5 rounded-full text-sm font-medium tracking-wide shadow-soft hover:bg-purple-800 disabled:opacity-50 disabled:cursor-not-allowed transition";
export const btnSecondary =
  "inline-flex items-center justify-center gap-2 border border-gray-300 bg-white text-gray-700 px-5 py-2.5 rounded-full text-sm font-medium hover:border-pink-300 hover:text-pink-700 disabled:opacity-50 transition";

export function Field({ label, error, children, htmlFor, required }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-red-500 text-xs mt-1" role="alert">{error}</p>}
    </div>
  );
}

export function Stars({ value, size = 16 }) {
  return (
    <span className="inline-flex text-gold" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (n <= Math.round(value) ? <FaStar key={n} size={size} /> : <FaRegStar key={n} size={size} />))}
    </span>
  );
}

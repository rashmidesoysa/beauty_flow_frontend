import { FaSpinner, FaInbox, FaChevronLeft, FaChevronRight, FaTimes, FaStar, FaRegStar } from "react-icons/fa";
import { ORDER_STATUS_STYLES, STOCK_STATUS_STYLES, humanize } from "../../utils/format";

export function Spinner({ className = "", label = "Loading" }) {
  return (
    <div className={`flex items-center justify-center py-12 ${className}`} role="status" aria-label={label}>
      <FaSpinner className="animate-spin text-pink-600 text-3xl" />
    </div>
  );
}

export function EmptyState({ title = "Nothing here yet", message, action }) {
  return (
    <div className="text-center py-14 bg-white rounded-xl border border-dashed border-gray-200">
      <FaInbox className="mx-auto text-4xl text-gray-300 mb-3" />
      <p className="font-semibold text-gray-700">{title}</p>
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
        <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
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
          className="px-3 py-1.5 border rounded-lg disabled:opacity-40 hover:bg-gray-50"
          disabled={meta.current_page <= 1}
          onClick={() => onPage(meta.current_page - 1)}
          aria-label="Previous page"
        >
          <FaChevronLeft />
        </button>
        <button
          className="px-3 py-1.5 border rounded-lg disabled:opacity-40 hover:bg-gray-50"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide ? "max-w-4xl" : "max-w-lg"} max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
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
    pink: "from-pink-500 to-rose-500",
    purple: "from-purple-500 to-indigo-500",
    green: "from-emerald-500 to-green-500",
    amber: "from-amber-500 to-orange-500",
    red: "from-red-500 to-rose-600",
    blue: "from-sky-500 to-blue-500",
  };
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
        {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
      </div>
      {Icon && (
        <div className={`bg-gradient-to-br ${tones[tone]} text-white p-3 rounded-xl shadow`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}

export const inputClass =
  "w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent";
export const btnPrimary =
  "inline-flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition";
export const btnSecondary =
  "inline-flex items-center justify-center gap-2 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 transition";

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
    <span className="inline-flex text-yellow-400" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (n <= Math.round(value) ? <FaStar key={n} size={size} /> : <FaRegStar key={n} size={size} />))}
    </span>
  );
}

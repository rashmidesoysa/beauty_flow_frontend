import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell } from "react-icons/fa";
import { notificationApi } from "../../api/admin";
import { formatDate } from "../../utils/format";

const POLL_MS = 60_000;

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);
  const navigate = useNavigate();

  const load = useCallback(() => {
    notificationApi
      .list()
      .then(({ data }) => {
        setItems(data.data);
        setUnread(data.unread_count);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), POLL_MS);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const openItem = async (n) => {
    if (!n.read_at) {
      await notificationApi.markRead(n.id).catch(() => {});
      load();
    }
    setOpen(false);
    if (n.data?.link) navigate(n.data.link);
  };

  const markAll = async () => {
    await notificationApi.markAllRead().catch(() => {});
    load();
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative w-10 h-10 flex items-center justify-center rounded-full bg-white border border-gray-200 text-gray-700 hover:text-pink-700 hover:border-pink-300 transition" aria-label={`Notifications (${unread} unread)`}>
        <FaBell size={20} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 bg-pink-600 ring-2 ring-cream text-white text-[10px] rounded-full min-w-4 h-4 px-1 flex items-center justify-center">{unread > 99 ? "99+" : unread}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-lift z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-blush/50">
            <span className="font-display text-lg font-semibold text-ink">Notifications</span>
            {unread > 0 && <button onClick={markAll} className="text-xs text-pink-600 hover:underline">Mark all read</button>}
          </div>
          <ul className="max-h-96 overflow-y-auto divide-y">
            {items.length === 0 && <li className="p-4 text-sm text-gray-500">You're all caught up.</li>}
            {items.map((n) => (
              <li key={n.id}>
                <button onClick={() => openItem(n)} className={`w-full text-left px-4 py-3 hover:bg-gray-50 ${n.read_at ? "" : "bg-pink-50/60"}`}>
                  <p className="text-sm font-medium text-gray-800">{n.data?.title}</p>
                  <p className="text-xs text-gray-600 line-clamp-2">{n.data?.message}</p>
                  <p className="text-[11px] text-gray-400 mt-1">{formatDate(n.created_at, true)}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

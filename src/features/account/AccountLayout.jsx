import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { FaBoxOpen, FaHeart, FaUser, FaSignOutAlt } from "react-icons/fa";
import { useCustomerAuth } from "../../context/CustomerAuthContext";
import { PageHero } from "../../components/store/StoreUI";

const links = [
  { to: "/account/orders", label: "My orders", icon: FaBoxOpen },
  { to: "/account/wishlist", label: "Wishlist", icon: FaHeart },
  { to: "/account/profile", label: "Profile & security", icon: FaUser },
];

export default function AccountLayout() {
  const { user, logout } = useCustomerAuth();
  const navigate = useNavigate();
  const first = user?.name?.split(" ")[0] || "there";
  const initials = (user?.name || "?").split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const signOut = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="bg-cream min-h-screen pb-20">
      <PageHero eyebrow="My account" title={`Hello, ${first}`} subtitle="Your orders, favourites and details in one place." compact />

      <div className="container mx-auto px-4 mt-4 grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <aside className="lg:sticky lg:top-32">
          {/* Mobile: horizontal pill tabs */}
          <nav className="lg:hidden flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1" aria-label="Account">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm border transition ${isActive ? "bg-ink text-white border-ink" : "bg-white text-gray-700 border-gray-200"}`}>
                <Icon size={12} /> {label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop: profile card + menu */}
          <div className="hidden lg:block bg-white rounded-[1.75rem] shadow-soft border border-gray-100 p-5">
            <div className="flex items-center gap-3 px-2 pb-5 mb-3 border-b border-gray-100">
              <span className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-300 via-pink-500 to-purple-700 text-white font-display text-lg flex items-center justify-center">{initials}</span>
              <div className="min-w-0">
                <p className="font-display text-xl font-semibold text-ink truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
            </div>
            <nav className="space-y-1" aria-label="Account">
              {links.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 px-4 py-2.5 rounded-full text-sm transition ${isActive ? "bg-ink text-white" : "text-gray-700 hover:bg-blush"}`}>
                  <Icon /> {label}
                </NavLink>
              ))}
              <button onClick={signOut} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 transition">
                <FaSignOutAlt /> Log out
              </button>
            </nav>
          </div>
        </aside>
        <section className="lg:col-span-3 min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  );
}

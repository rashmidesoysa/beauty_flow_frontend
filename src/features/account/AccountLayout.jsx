import { NavLink, Outlet } from "react-router-dom";
import { FaBoxOpen, FaHeart, FaUser } from "react-icons/fa";
import { useCustomerAuth } from "../../context/CustomerAuthContext";

const links = [
  { to: "/account/orders", label: "My orders", icon: FaBoxOpen },
  { to: "/account/wishlist", label: "Wishlist", icon: FaHeart },
  { to: "/account/profile", label: "Profile & security", icon: FaUser },
];

export default function AccountLayout() {
  const { user } = useCustomerAuth();
  return (
    <div className="pt-36 pb-20 bg-cream min-h-screen">
      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="bg-white rounded-3xl shadow-soft border border-gray-100 p-5 h-fit">
          <p className="eyebrow px-3">My account</p>
          <p className="font-display text-2xl font-semibold text-ink px-3 mt-1 mb-4 truncate">{user?.name}</p>
          <nav className="space-y-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-full text-sm transition ${isActive ? "bg-ink text-white" : "text-gray-700 hover:bg-blush"}`
                }
              >
                <Icon /> {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <section className="lg:col-span-3">
          <Outlet />
        </section>
      </div>
    </div>
  );
}

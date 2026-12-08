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
    <div className="pt-24 pb-16 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="bg-white rounded-xl shadow-sm p-4 h-fit">
          <p className="text-sm text-gray-500 px-3">Signed in as</p>
          <p className="font-semibold text-gray-800 px-3 mb-4 truncate">{user?.name}</p>
          <nav className="space-y-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${isActive ? "bg-pink-50 text-pink-700 font-semibold" : "text-gray-700 hover:bg-gray-50"}`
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

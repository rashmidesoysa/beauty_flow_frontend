import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  FaTachometerAlt,
  FaBox,
  FaShoppingCart,
  FaWarehouse,
  FaTruck,
  FaUsers,
  FaChartLine,
  FaChevronDown,
  FaChevronLeft,
  FaTags,
  FaPalette,
  FaHourglassHalf,
  FaClipboardList,
  FaStar,
    FaCog,
  FaSignOutAlt,
  FaFolder,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Menu items with submenus
const menuItems = [
  { path: "/admin", name: "Dashboard", icon: FaTachometerAlt, exact: true },
  {
    name: "Catalog",
    icon: FaBox,
    submenu: [
      { path: "/admin/items", name: "Items", icon: FaTags },
      { path: "/admin/products/categories", name: "Categories", icon: FaPalette },
      { path: "/admin/products/subcategories", name: "Subcategories", icon: FaFolder },
      { path: "/admin/products/brands", name: "Brands", icon: FaStar },
    ],
  },
  { path: "/admin/orders", name: "Orders", icon: FaShoppingCart },
  {
    name: "Inventory",
    icon: FaWarehouse,
    submenu: [
      { path: "/admin/inventory", name: "Stock & Alerts", icon: FaClipboardList },
      { path: "/admin/grn", name: "Goods Received Notes", icon: FaHourglassHalf },
    ],
  },
  {
    name: "Suppliers",
    icon: FaTruck,
    submenu: [
      { path: "/admin/suppliers", name: "All Suppliers" },
      { path: "/admin/suppliers/performance", name: "Performance" },
    ],
  },
  {
    name: "Customers",
    icon: FaUsers,
    submenu: [
      { path: "/admin/customers", name: "All Customers" },
      { path: "/admin/customers/reviews", name: "Reviews & Ratings" },
      { path: "/admin/customers/wishlist", name: "Wishlist Insights" },
    ],
  },
  { path: "/admin/reports", name: "Reports", icon: FaChartLine },
  { path: "/admin/users", name: "Administrators", icon: FaCog },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  const [openMenus, setOpenMenus] = useState({});
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const toggleSubmenu = (menuName) => {
    setOpenMenus((prev) => ({
      ...prev,
      [menuName]: !prev[menuName],
    }));
  };

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  // Check if any submenu item is active
  const isSubmenuActive = (submenuItems) => {
    return submenuItems?.some((item) => location.pathname.startsWith(item.path));
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-ink/50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar - Light Mode */}
      <aside
        className={`
        fixed md:sticky top-0 left-0 z-30 h-screen 
        bg-ink text-white/80
        shadow-lift
        transform transition-all duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"} 
        md:translate-x-0
        w-64
        overflow-y-auto
        scrollbar-hide
      `}
      >
        {/* Logo Section */}
        <div className="px-5 py-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 via-pink-500 to-purple-600 flex items-center justify-center font-display text-lg font-semibold text-white">BF</span>
              <div className="leading-none">
                <p className="font-display text-2xl font-semibold text-white">Beauty Flow</p>
                <p className="text-[9px] uppercase tracking-[0.32em] text-pink-300 mt-1">Admin studio</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="md:hidden text-white/50 hover:text-white"
            >
              <FaChevronLeft size={16} />
            </button>
          </div>
        </div>

        {/* Navigation Menu - No overflow, just natural height */}
        <nav className="mt-6 px-3 pb-24">
          {menuItems.map((item) => (
            <div key={item.name} className="mb-1">
              {item.submenu ? (
                // Menu with submenu
                <div>
                  <button
                    onClick={() => toggleSubmenu(item.name)}
                    className={`
                      w-full flex items-center justify-between px-3 py-2.5 rounded-xl
                      transition-all duration-200
                      ${
                        isSubmenuActive(item.submenu)
                          ? "bg-white/10 text-white"
                          : "text-white/70 hover:bg-white/5 hover:text-white"
                      }
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="text-lg" />
                      <span className="font-medium text-sm">{item.name}</span>
                    </div>
                    <FaChevronDown
                      className={`transition-transform duration-200 text-xs
                        ${openMenus[item.name] ? "rotate-180" : ""}
                      `}
                    />
                  </button>

                  {/* Submenu Items */}
                  {openMenus[item.name] && (
                    <div className="ml-6 mt-1 space-y-0.5 border-l border-white/10 pl-3">
                      {item.submenu.map((subItem) => (
                        <NavLink
                          key={subItem.path}
                          to={subItem.path}
                          className={({ isActive }) => `
                            flex items-center gap-3 px-3 py-2 rounded-lg
                            transition-all duration-200 text-sm
                            ${
                              isActive
                                ? "text-pink-300 bg-white/5"
                                : "text-white/55 hover:text-white"
                            }
                          `}
                          onClick={() => setIsOpen(false)}
                        >
                          {subItem.icon && <subItem.icon className="text-xs" />}
                          <span>{subItem.name}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                // Direct link
                <NavLink
                  to={item.path}
                  end={item.exact}
                  className={({ isActive }) => `
                    flex items-center justify-between px-3 py-2.5 rounded-xl
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-pink-300 text-ink font-medium shadow-soft"
                        : "text-white/70 hover:bg-white/5 hover:text-white"
                    }
                  `}
                  onClick={() => setIsOpen(false)}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="text-lg" />
                    <span className="font-medium text-sm">{item.name}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`
                      text-xs px-2 py-1 rounded-full
                      ${item.badgeColor === "red" ? "bg-red-100 text-red-600" : ""}
                      ${item.badgeColor === "green" ? "bg-green-100 text-green-600" : ""}
                      ${!item.badgeColor ? "bg-pink-100 text-pink-600" : ""}
                    `}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              )}
            </div>
          ))}
        </nav>

        {/* Footer Section in Sidebar - Logout Button */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 bg-ink">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/70 hover:bg-white/5 hover:text-pink-300 transition-all duration-200"
          >
            <FaSignOutAlt className="text-lg" />
            <span className="font-medium text-sm">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

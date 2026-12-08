import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaShoppingBag, FaSearch, FaUser, FaShoppingCart, FaBars, FaTimes, FaHeart, FaBoxOpen, FaSignOutAlt } from "react-icons/fa";
import { useCustomerAuth } from "../../context/CustomerAuthContext";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Shop", path: "/shop" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const { isAuthenticated, user, cartCount, wishlistIds, logout } = useCustomerAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false);
    window.addEventListener("scroll", onScroll);
    document.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(search.trim() ? `/shop?search=${encodeURIComponent(search.trim())}` : "/shop");
    setIsOpen(false);
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/");
  };

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? "bg-white shadow-lg py-2" : "bg-white/90 backdrop-blur py-3"}`}>
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center gap-4">
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full flex items-center justify-center">
                <FaShoppingBag className="text-white text-xl" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">Beauty Flow</span>
            </Link>

            <div className="hidden md:flex items-center gap-7">
              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  className={({ isActive }) => `font-medium transition ${isActive ? "text-pink-600" : "text-gray-700 hover:text-pink-600"}`}
                >
                  {link.name}
                </NavLink>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <form onSubmit={submitSearch} className="relative" role="search">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products"
                  aria-label="Search products"
                  className="pl-9 pr-3 py-2 w-48 lg:w-60 rounded-full border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400"
                />
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              </form>

              <Link to="/account/wishlist" className="p-2 text-gray-600 hover:text-pink-600 relative" aria-label="Wishlist">
                <FaHeart size={20} />
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{wishlistIds.length}</span>
                )}
              </Link>

              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenuOpen((v) => !v)} className="p-2 text-gray-600 hover:text-pink-600" aria-label="Account menu" aria-expanded={menuOpen}>
                  <FaUser size={20} />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border overflow-hidden z-50">
                    {isAuthenticated ? (
                      <>
                        <div className="px-4 py-3 bg-gray-50 border-b">
                          <p className="font-semibold text-gray-800 truncate">{user?.name}</p>
                          <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                        </div>
                        <Link onClick={() => setMenuOpen(false)} to="/account/orders" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700"><FaBoxOpen /> My orders</Link>
                        <Link onClick={() => setMenuOpen(false)} to="/account/wishlist" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700"><FaHeart /> Wishlist</Link>
                        <Link onClick={() => setMenuOpen(false)} to="/account/profile" className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 text-gray-700"><FaUser /> Profile</Link>
                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2 hover:bg-red-50 text-red-600 border-t"><FaSignOutAlt /> Logout</button>
                      </>
                    ) : (
                      <>
                        <Link onClick={() => setMenuOpen(false)} to="/customer/login" className="block px-4 py-2 hover:bg-gray-50 text-gray-700">Log in</Link>
                        <Link onClick={() => setMenuOpen(false)} to="/customer/register" className="block px-4 py-2 hover:bg-gray-50 text-gray-700">Create account</Link>
                      </>
                    )}
                  </div>
                )}
              </div>

              <Link to="/cart" className="relative bg-pink-600 text-white px-4 py-2 rounded-full hover:bg-pink-700 transition flex items-center gap-2" aria-label={`Cart with ${cartCount} items`}>
                <FaShoppingCart size={18} />
                <span className="text-sm font-semibold">Cart</span>
                {cartCount > 0 && (
                  <span data-testid="cart-count" className="absolute -top-2 -right-2 bg-yellow-400 text-gray-800 text-xs rounded-full min-w-5 h-5 px-1 flex items-center justify-center font-bold">{cartCount}</span>
                )}
              </Link>
            </div>

            <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-gray-700" aria-label="Toggle menu">
              {isOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>
      </nav>

      <div className={`fixed inset-0 z-40 bg-white transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"} md:hidden`} style={{ top: "64px" }}>
        <div className="flex flex-col p-6 space-y-3">
          <form onSubmit={submitSearch} role="search">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className="w-full px-4 py-2 rounded-full border" />
          </form>
          {navLinks.map((link) => (
            <Link key={link.path} to={link.path} onClick={() => setIsOpen(false)} className="text-gray-700 hover:text-pink-600 font-medium py-2 border-b">{link.name}</Link>
          ))}
          <Link to="/cart" onClick={() => setIsOpen(false)} className="py-2 border-b text-gray-700">Cart ({cartCount})</Link>
          {isAuthenticated ? (
            <>
              <Link to="/account/orders" onClick={() => setIsOpen(false)} className="py-2 border-b text-gray-700">My orders</Link>
              <Link to="/account/wishlist" onClick={() => setIsOpen(false)} className="py-2 border-b text-gray-700">Wishlist</Link>
              <Link to="/account/profile" onClick={() => setIsOpen(false)} className="py-2 border-b text-gray-700">Profile</Link>
              <button onClick={() => { setIsOpen(false); handleLogout(); }} className="py-2 text-left text-red-600">Logout</button>
            </>
          ) : (
            <div className="flex gap-4 pt-4">
              <Link to="/customer/login" onClick={() => setIsOpen(false)} className="flex-1 text-center bg-pink-600 text-white py-2 rounded-full">Login</Link>
              <Link to="/customer/register" onClick={() => setIsOpen(false)} className="flex-1 text-center border-2 border-pink-600 text-pink-600 py-2 rounded-full">Register</Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

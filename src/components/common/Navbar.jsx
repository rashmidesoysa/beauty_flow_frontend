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

  const iconBtn = "relative w-10 h-10 flex items-center justify-center rounded-full text-gray-700 hover:bg-blush hover:text-pink-700 transition";

  return (
    <>
      <header className="fixed top-0 w-full z-50">
        <div className={`bg-ink text-white/85 text-[11px] tracking-[0.2em] uppercase text-center overflow-hidden transition-all duration-300 ${scrolled ? "max-h-0" : "max-h-10 py-2"}`}>
          Free delivery over LKR 10,000<span className="hidden sm:inline"> · Cash on delivery</span>
        </div>
        <nav className={`transition-all duration-300 border-b ${scrolled ? "bg-white/95 backdrop-blur shadow-soft border-transparent py-2" : "bg-cream/90 backdrop-blur border-gray-200/70 py-3"}`}>
          <div className="container mx-auto px-4">
            <div className="flex justify-between items-center gap-4">
              <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="Beauty Flow home">
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-300 via-pink-500 to-purple-700 flex items-center justify-center shadow-soft">
                  <FaShoppingBag className="text-white text-sm" />
                </span>
                <span className="leading-none">
                  <span className="block font-display text-2xl font-semibold text-ink">Beauty Flow</span>
                  <span className="block text-[9px] tracking-[0.35em] uppercase text-gray-500 mt-0.5">Cosmetics &amp; Care</span>
                </span>
              </Link>

              <div className="hidden md:flex items-center gap-8">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    end={link.path === "/"}
                    className={({ isActive }) =>
                      `relative text-[13px] uppercase tracking-[0.18em] transition after:absolute after:left-0 after:-bottom-1.5 after:h-px after:bg-pink-600 after:transition-all ${
                        isActive ? "text-pink-700 after:w-full" : "text-gray-700 hover:text-pink-700 after:w-0 hover:after:w-full"
                      }`
                    }
                  >
                    {link.name}
                  </NavLink>
                ))}
              </div>

              <div className="hidden md:flex items-center gap-1.5">
                <form onSubmit={submitSearch} className="relative mr-1" role="search">
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products"
                    aria-label="Search products"
                    className="pl-9 pr-3 py-2 w-44 lg:w-56 rounded-full bg-white border border-gray-200 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-300 transition"
                  />
                  <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={12} />
                </form>

                <Link to="/account/wishlist" className={iconBtn} aria-label="Wishlist">
                  <FaHeart size={17} />
                  {wishlistIds.length > 0 && (
                    <span className="absolute top-0.5 right-0.5 bg-pink-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">{wishlistIds.length}</span>
                  )}
                </Link>

                <div className="relative" ref={menuRef}>
                  <button onClick={() => setMenuOpen((v) => !v)} className={iconBtn} aria-label="Account menu" aria-expanded={menuOpen}>
                    <FaUser size={16} />
                  </button>
                  {menuOpen && (
                    <div className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-lift border border-gray-100 overflow-hidden z-50 animate-fade-up">
                      {isAuthenticated ? (
                        <>
                          <div className="px-4 py-3 bg-blush/60 border-b border-gray-100">
                            <p className="font-display text-lg font-semibold text-gray-900 truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                          </div>
                          <Link onClick={() => setMenuOpen(false)} to="/account/orders" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 text-gray-700"><FaBoxOpen className="text-pink-500" /> My orders</Link>
                          <Link onClick={() => setMenuOpen(false)} to="/account/wishlist" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 text-gray-700"><FaHeart className="text-pink-500" /> Wishlist</Link>
                          <Link onClick={() => setMenuOpen(false)} to="/account/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-gray-50 text-gray-700"><FaUser className="text-pink-500" /> Profile</Link>
                          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-red-50 text-red-600 border-t border-gray-100"><FaSignOutAlt /> Logout</button>
                        </>
                      ) : (
                        <div className="p-4 space-y-2">
                          <p className="font-display text-lg text-gray-900">Welcome, beautiful</p>
                          <p className="text-xs text-gray-500 mb-2">Sign in to track orders and save favourites.</p>
                          <Link onClick={() => setMenuOpen(false)} to="/customer/login" className="block text-center bg-ink text-white text-sm py-2 rounded-full hover:bg-purple-800 transition">Log in</Link>
                          <Link onClick={() => setMenuOpen(false)} to="/customer/register" className="block text-center border border-gray-300 text-sm py-2 rounded-full hover:border-pink-300 hover:text-pink-700 transition">Create account</Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <Link to="/cart" className="relative ml-1 bg-ink text-white pl-4 pr-5 py-2.5 rounded-full hover:bg-purple-800 transition flex items-center gap-2 shadow-soft" aria-label={`Cart with ${cartCount} items`}>
                  <FaShoppingCart size={14} />
                  <span className="text-xs uppercase tracking-[0.18em]">Bag</span>
                  {cartCount > 0 && (
                    <span data-testid="cart-count" className="absolute -top-1.5 -right-1.5 bg-pink-400 text-white text-[11px] rounded-full min-w-5 h-5 px-1 flex items-center justify-center font-semibold ring-2 ring-white">{cartCount}</span>
                  )}
                </Link>
              </div>

              <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-gray-800" aria-label="Toggle menu">
                {isOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
              </button>
            </div>
          </div>
        </nav>
      </header>

      <div className={`fixed inset-0 z-40 bg-cream transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"} md:hidden`} style={{ top: "64px" }}>
        <div className="flex flex-col p-6 space-y-2">
          <form onSubmit={submitSearch} role="search" className="mb-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products" className="w-full px-4 py-2.5 rounded-full border border-gray-200 bg-white" />
          </form>
          {navLinks.map((link) => (
            <Link key={link.path} to={link.path} onClick={() => setIsOpen(false)} className="font-display text-2xl text-gray-900 hover:text-pink-700 py-2 border-b border-gray-200">{link.name}</Link>
          ))}
          <Link to="/cart" onClick={() => setIsOpen(false)} className="py-2 border-b border-gray-200 text-gray-700">Bag ({cartCount})</Link>
          {isAuthenticated ? (
            <>
              <Link to="/account/orders" onClick={() => setIsOpen(false)} className="py-2 border-b border-gray-200 text-gray-700">My orders</Link>
              <Link to="/account/wishlist" onClick={() => setIsOpen(false)} className="py-2 border-b border-gray-200 text-gray-700">Wishlist</Link>
              <Link to="/account/profile" onClick={() => setIsOpen(false)} className="py-2 border-b border-gray-200 text-gray-700">Profile</Link>
              <button onClick={() => { setIsOpen(false); handleLogout(); }} className="py-2 text-left text-red-600">Logout</button>
            </>
          ) : (
            <div className="flex gap-3 pt-4">
              <Link to="/customer/login" onClick={() => setIsOpen(false)} className="flex-1 text-center bg-ink text-white py-2.5 rounded-full">Login</Link>
              <Link to="/customer/register" onClick={() => setIsOpen(false)} className="flex-1 text-center border border-ink text-ink py-2.5 rounded-full">Register</Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

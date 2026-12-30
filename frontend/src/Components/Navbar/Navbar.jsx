import React, { useContext, useEffect, useState } from "react";
import logo from "../Assets/logo.png";
import cart from "../Assets/cart_icon.png";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const { getTotalCartItems } = useContext(ShopContext);
  const location = useLocation();
  const navigate = useNavigate();

  const isLoggedIn = Boolean(sessionStorage.getItem("auth-token"));

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/api/categories`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setCategories(data);
        } else if (data?.success && Array.isArray(data.categories)) {
          setCategories(data.categories);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    };

    fetchCategories();
  }, []);

  const menuItems = [
    { name: "Shop", path: "/", key: "shop" },
    ...categories.map((cat) => {
      const slug = (cat.slug || cat.name).toLowerCase();
      const label = cat.name.charAt(0).toUpperCase() + cat.name.slice(1);
      return {
        name: label,
        path: `/${slug}`,
        key: slug,
      };
    }),
  ];

  const getActiveKey = () => {
    if (location.pathname === "/") return "shop";
    const match = menuItems.find(
      (item) =>
        item.key !== "shop" &&
        location.pathname.toLowerCase().startsWith(item.path.toLowerCase())
    );
    return match ? match.key : "";
  };

  const activeKey = getActiveKey();
  const totalItems = getTotalCartItems();

  const handleLogout = () => {
    sessionStorage.removeItem("auth-token");
    sessionStorage.removeItem("user-role");
    setIsOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <header className="w-full sticky top-0 z-50 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#E7E5E4]">
      <div
        className={`max-w-7xl mx-auto flex items-center h-20 ${
          isLoggedIn ? "justify-between px-4 sm:px-6 lg:px-12" : "justify-center px-4"
        }`}
      >
        {/* Logo + Brand Wordmark */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <img
            src={logo}
            alt="Shopper Logo"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain"
          />
          <span className="text-[#18181B] text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-1.5">
            SHOPPER
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C]" />
          </span>
        </Link>

        {/* Navigation + Actions (only when logged in) */}
        {isLoggedIn && (
          <>
            {/* Desktop Menu */}
            <nav className="hidden md:flex items-center gap-7 lg:gap-9">
              {menuItems.map((item) => {
                const isActive = activeKey === item.key;
                return (
                  <Link
                    key={item.key}
                    to={item.path}
                    className={`relative py-1 text-sm font-semibold transition-colors ${
                      isActive
                        ? "text-[#18181B]"
                        : "text-[#71717A] hover:text-[#18181B]"
                    }`}
                  >
                    {item.name}
                    <span
                      className={`absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-[#C2410C] transition-transform duration-300 origin-left ${
                        isActive ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Right: Cart + Logout + Mobile Toggle */}
            <div className="flex items-center gap-4 sm:gap-5">
              {/* Track Orders */}
              <Link
                to="/my-orders"
                className="px-4 py-2 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-xs font-semibold whitespace-nowrap transition-colors"
              >
                Track Order
              </Link>

              {/* Cart Icon */}
              <Link
                to="/cart"
                aria-label="Shopping cart"
                className="relative p-2 rounded-full hover:bg-[#F2F0EC] transition-colors"
              >
                <img
                  src={cart}
                  alt="Cart"
                  className="w-6 h-6 object-contain"
                />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 min-w-4.5 h-4.5 px-1 flex items-center justify-center rounded-full text-[10px] font-bold bg-[#C2410C] text-[#FAF9F6] shadow-xs">
                    {totalItems}
                  </span>
                )}
              </Link>

              {/* Desktop Logout */}
              <button
                type="button"
                onClick={handleLogout}
                className="hidden md:inline-flex items-center justify-center px-6 py-2 rounded-full border border-[#D6D3D1] bg-white hover:bg-[#18181B] hover:border-[#18181B] hover:text-[#FAF9F6] text-[#18181B] text-xs font-semibold tracking-wide transition-colors duration-200 cursor-pointer"
              >
                Logout
              </button>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                aria-label="Toggle navigation menu"
                onClick={() => setIsOpen(!isOpen)}
                className="md:hidden p-2 rounded-xl border border-[#E7E5E4] text-[#18181B] hover:bg-[#F2F0EC] transition-colors cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  {isOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Mobile Dropdown Menu */}
      {isLoggedIn && isOpen && (
        <div className="md:hidden bg-[#FAF9F6] border-t border-[#E7E5E4] shadow-lg">
          <ul className="flex flex-col px-6 py-5 gap-2">
            {menuItems.map((item) => {
              const isActive = activeKey === item.key;
              return (
                <li key={item.key}>
                  <Link
                    to={item.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-[#18181B] text-[#FAF9F6]"
                        : "text-[#52525B] hover:bg-[#F2F0EC] hover:text-[#18181B]"
                    }`}
                  >
                    <span>{item.name}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C]" />
                    )}
                  </Link>
                </li>
              );
            })}

            <li className="pt-3 mt-2 border-t border-[#E7E5E4]">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-3 rounded-full bg-white border border-[#D6D3D1] hover:bg-[#C2410C] hover:border-[#C2410C] hover:text-white text-[#18181B] text-sm font-semibold transition-colors cursor-pointer"
              >
                Logout
              </button>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

export default Navbar;
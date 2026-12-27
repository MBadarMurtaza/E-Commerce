import React from "react";
import { Link } from "react-router-dom";
import navlogo from "../../Assets/nav-logo.svg";
import navProfile from "../../Assets/nav-profile.svg";

function Navbar() {
  return (
    <header className="w-full sticky top-0 z-30 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#E7E5E4]">
      <div className="flex items-center justify-between py-3.5 px-6 md:px-12">
        {/* Brand Logo + Badge */}
        <Link to="/admin" className="flex items-center gap-3 group">
          <img
            src={navlogo}
            alt="Shopper Admin Logo"
            className="w-30 sm:w-37.5 md:w-42.5 h-auto object-contain"
          />
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#18181B] text-[#FAF9F6] text-[10px] font-bold uppercase tracking-[0.16em]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C]" />
            Admin
          </span>
        </Link>

        {/* Right Actions + Profile */}
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="hidden sm:inline-block px-4 py-1.5 rounded-full bg-white border border-[#D6D3D1] hover:border-[#18181B] text-[#18181B] text-xs font-semibold transition-colors"
          >
            View Store →
          </Link>

          <div className="p-0.5 rounded-full border-2 border-[#E7E5E4] hover:border-[#C2410C] transition-colors bg-white shadow-sm">
            <img
              src={navProfile}
              alt="Admin Profile"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

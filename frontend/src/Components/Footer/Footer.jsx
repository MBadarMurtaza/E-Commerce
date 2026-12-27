import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import footer_logo from "../Assets/logo_big.png";
import instagram_icon from "../Assets/instagram_icon.png";
import pintester_icon from "../Assets/pintester_icon.png";
import whatsapp_icon from "../Assets/whatsapp_icon.png";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const DEFAULT_CATEGORIES = [
  { name: "women", slug: "women" },
  { name: "men", slug: "men" },
  { name: "kid", slug: "kid" },
  { name: "shoes", slug: "shoes" },
  { name: "accessories", slug: "accessories" },
];

function Footer() {
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);

  useEffect(() => {
    fetch(`${API_URL}/api/categories`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        } else if (
          data?.success &&
          Array.isArray(data.categories) &&
          data.categories.length > 0
        ) {
          setCategories(data.categories);
        }
      })
      .catch(() => {
        // Keep default categories if backend is unreachable
      });
  }, []);

  const socials = [
    { icon: instagram_icon, label: "Instagram", href: "https://instagram.com" },
    { icon: pintester_icon, label: "Pinterest", href: "https://pinterest.com" },
    { icon: whatsapp_icon, label: "WhatsApp", href: "https://whatsapp.com" },
  ];

  return (
    <footer className="w-full bg-[#18181B] text-zinc-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-16 pb-10">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* 1. Brand Column */}
          <div className="space-y-5">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="bg-[#FAF9F6] rounded-xl p-1.5 shadow-sm group-hover:scale-105 transition-transform">
                <img
                  src={footer_logo}
                  alt="Shopper logo"
                  className="w-9 h-9 object-contain"
                />
              </div>
              <span className="text-[#FAF9F6] text-2xl font-extrabold tracking-tight">
                SHOPPER
              </span>
            </Link>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-xs">
              Thoughtfully curated apparel, footwear, and everyday essentials
              designed to mix effortlessly.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-1">
              {socials.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-[#C2410C] border border-white/10 flex items-center justify-center transition-all duration-300 hover:-translate-y-0.5"
                >
                  <img
                    src={item.icon}
                    alt={item.label}
                    className="w-4 h-4 object-contain brightness-0 invert"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* 2. Dynamic Shop Categories */}
          <div className="space-y-4">
            <h3 className="text-[#FDBA74] font-semibold text-[11px] uppercase tracking-[0.2em]">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-zinc-400 hover:text-[#FAF9F6] transition-colors"
                >
                  All Collections
                </Link>
              </li>
              {categories.map((cat) => {
                const slug = (cat.slug || cat.name).toLowerCase();
                const label =
                  cat.name.charAt(0).toUpperCase() + cat.name.slice(1);
                return (
                  <li key={cat._id || slug}>
                    <Link
                      to={`/${slug}`}
                      className="text-zinc-400 hover:text-[#FAF9F6] transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* 3. Company Links */}
          <div className="space-y-4">
            <h3 className="text-[#FDBA74] font-semibold text-[11px] uppercase tracking-[0.2em]">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-zinc-400 hover:text-[#FAF9F6] transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="text-zinc-400 hover:text-[#FAF9F6] transition-colors"
                >
                  Offices & Stores
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="text-zinc-400 hover:text-[#FAF9F6] transition-colors"
                >
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  className="text-zinc-400 hover:text-[#FAF9F6] transition-colors"
                >
                  Careers
                </Link>
              </li>
            </ul>
          </div>

          {/* 4. Support & Contact */}
          <div className="space-y-4">
            <h3 className="text-[#FDBA74] font-semibold text-[11px] uppercase tracking-[0.2em]">
              Contact & Support
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-400">
              <li className="hover:text-[#FAF9F6] transition-colors">
                support@shopper.pk
              </li>
              <li className="hover:text-[#FAF9F6] transition-colors">
                +92 300 1234567
              </li>
              <li>Mon – Sat: 9:00 AM – 8:00 PM</li>
            </ul>

            <div className="pt-2">
              <p className="text-[10px] text-zinc-500 mb-2 font-semibold uppercase tracking-[0.18em]">
                Accepted Payments
              </p>
              <div className="flex flex-wrap gap-2">
                {["Card", "COD", "Bank Transfer"].map((method) => (
                  <span
                    key={method}
                    className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-zinc-200"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <p>© {new Date().getFullYear()} Shopper. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-[#FAF9F6] cursor-pointer transition-colors">
              Privacy Policy
            </span>
            <span className="hover:text-[#FAF9F6] cursor-pointer transition-colors">
              Terms of Service
            </span>
            <span className="hover:text-[#FAF9F6] cursor-pointer transition-colors">
              Returns & Refunds
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

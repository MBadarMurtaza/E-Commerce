import React from "react";
import { Link } from "react-router-dom";
import exclusive_img from "../Assets/exclusive_image.png";

function Offers() {
  return (
    <section className="w-full bg-[#FAF9F6] py-10 sm:py-16 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto relative rounded-[2.5rem] bg-[#18181B] text-[#FAF9F6] overflow-hidden border border-white/10 shadow-xl">
        {/* Subtle Warm Terracotta Glow */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#C2410C]/20 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10 px-8 sm:px-14 lg:px-20 pt-12 md:pt-0">
          {/* Left Content */}
          <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left py-2 md:py-16 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FDBA74]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C]" />
              Limited Edition
            </span>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
              Exclusive Offers
              <span className="block text-[#FDBA74]">For You</span>
            </h2>

            <p className="text-sm sm:text-base text-zinc-300 max-w-md leading-relaxed">
              Curated seasonal markdowns on our most-loved best sellers. Crafted for timeless style, available while stocks last.
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
              <Link
                to="/women"
                className="px-8 py-3.5 rounded-full bg-[#C2410C] hover:bg-[#EA580C] text-white text-sm font-semibold tracking-wide shadow-sm transition-colors duration-300"
              >
                Check Now →
              </Link>
              <Link
                to="/men"
                className="px-7 py-3.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-[#FAF9F6] text-sm font-semibold transition-colors duration-300"
              >
                Shop Men
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-1.5 pt-4 text-xs text-zinc-400 border-t border-white/10 w-full max-w-md">
              <span>Up to 40% Off</span>
              <span>·</span>
              <span>Free Shipping $75+</span>
              <span>·</span>
              <span>Easy Returns</span>
            </div>
          </div>

          {/* Right Image */}
          <div className="flex-1 flex items-end justify-center self-end w-full">
            <img
              src={exclusive_img}
              alt="Exclusive Offers"
              className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-110 object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Offers;

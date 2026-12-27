import React from "react";
import { Link } from "react-router-dom";
import hero_img from "../Assets/hero_image.png";

function Hero() {
  return (
    <section className="w-full bg-[#FAF9F6] overflow-hidden border-b border-[#E7E5E4]">
      <div className="max-w-7xl mx-auto min-h-[calc(100vh-80px)] max-h-220 flex flex-col md:flex-row items-center justify-between gap-10 px-6 sm:px-10 lg:px-12 py-12 md:py-0">
        {/* Left: Editorial Copy */}
        <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left space-y-6 z-10">
          {/* Kicker Pill */}
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C]" />
            New Arrivals Only
          </span>

          {/* Display Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-[84px] font-extrabold tracking-tight text-[#18181B] leading-[1.02]">
            New
            <span className="block">Collections</span>
            <span className="block text-[#C2410C]">For Everyone.</span>
          </h1>

          {/* Supporting Copy */}
          <p className="text-sm sm:text-base text-[#52525B] max-w-md leading-relaxed">
            Elevated essentials and seasonal silhouettes designed with clean
            tailoring and lasting comfort.
          </p>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
            <Link
              to="/women"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-sm font-semibold tracking-wide shadow-sm transition-colors duration-300"
            >
              Latest Collection
              <span aria-hidden="true">→</span>
            </Link>

            <Link
              to="/men"
              className="inline-flex items-center px-7 py-3.5 rounded-full bg-white hover:bg-[#F2F0EC] border border-[#D6D3D1] hover:border-[#18181B] text-[#18181B] text-sm font-semibold transition-colors duration-300"
            >
              Explore Men
            </Link>
          </div>

          {/* Subtle Editorial Trust Strip */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2 pt-4 border-t border-[#E7E5E4] text-xs font-medium text-[#71717A] w-full max-w-md">
            <span>✓ Free Shipping $75+</span>
            <span>✓ 30-Day Returns</span>
            <span>✓ Curated Quality</span>
          </div>
        </div>

        {/* Right: Hero Image with Soft Editorial Backdrop */}
        <div className="flex-1 relative flex items-end justify-center self-end w-full">
          <div className="relative w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg flex justify-center">
            {/* Soft Warm Stone Arch Backdrop */}
            <div className="absolute bottom-0 w-[85%] h-[85%] rounded-t-full bg-[#F2F0EC] border border-[#E7E5E4] z-0" />

            <img
              src={hero_img}
              alt="Latest fashion collection"
              className="relative z-10 w-full h-auto object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;

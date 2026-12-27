import React, { useState } from "react";

const SAMPLE_REVIEWS = [
  {
    name: "Ayesha K.",
    rating: 5,
    date: "Dec 2026",
    comment:
      "The fabric weight and stitching feel far above the price point. Fits true to size and holds its shape after washing.",
  },
  {
    name: "Hamza R.",
    rating: 4,
    date: "Nov 2026",
    comment:
      "Clean silhouette and quick delivery. Paired it straight out of the box—super comfortable for all-day wear.",
  },
  {
    name: "Sana M.",
    rating: 5,
    date: "Nov 2026",
    comment:
      "Subtle, well-tailored, and easy to dress up or down. Definitely coming back for another piece from this drop.",
  },
];

function DescriptionBox({ description }) {
  const [activeTab, setActiveTab] = useState("description");

  return (
    <section className="w-full bg-white border border-[#E7E5E4] rounded-4xl shadow-sm p-6 sm:p-8 lg:p-10">
      {/* Tabs */}
      <div className="flex flex-wrap gap-6 sm:gap-10 border-b border-[#E7E5E4]">
        <button
          type="button"
          onClick={() => setActiveTab("description")}
          className={`relative pb-3.5 text-sm sm:text-base font-bold tracking-tight transition-colors cursor-pointer ${
            activeTab === "description"
              ? "text-[#18181B]"
              : "text-[#71717A] hover:text-[#18181B]"
          }`}
        >
          Description
          <span
            className={`absolute left-0 right-0 -bottom-px h-0.5 rounded-full bg-[#C2410C] transition-transform duration-300 origin-left ${
              activeTab === "description" ? "scale-x-100" : "scale-x-0"
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("reviews")}
          className={`relative pb-3.5 text-sm sm:text-base font-bold tracking-tight transition-colors cursor-pointer flex items-center gap-2 ${
            activeTab === "reviews"
              ? "text-[#18181B]"
              : "text-[#71717A] hover:text-[#18181B]"
          }`}
        >
          <span>Reviews</span>
          <span className="px-2 py-0.5 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-[11px] font-semibold text-[#52525B]">
            122
          </span>
          <span
            className={`absolute left-0 right-0 -bottom-px h-0.5 rounded-full bg-[#C2410C] transition-transform duration-300 origin-left ${
              activeTab === "reviews" ? "scale-x-100" : "scale-x-0"
            }`}
          />
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "description" ? (
        <div className="mt-6 sm:mt-8 space-y-6">
          <div className="text-[#52525B] leading-relaxed space-y-4 text-sm sm:text-base max-w-3xl">
            {description ? (
              <p>{description}</p>
            ) : (
              <>
                <p>
                  Designed for effortless versatility, this piece balances
                  refined tailoring with everyday durability. Finished with
                  breathable, mid-weight fabric that drapes cleanly and softens
                  with wear.
                </p>
                <p>
                  Whether layered under outerwear or worn on its own, the
                  minimalist silhouette transitions smoothly from casual
                  weekends to dressed-up evenings.
                </p>
              </>
            )}
          </div>

          {/* Editorial Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-[#FAF9F6] border border-[#E7E5E4] rounded-2xl p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C2410C] mb-1">
                Material
              </p>
              <p className="text-sm font-semibold text-[#18181B]">
                Premium Cotton Blend
              </p>
            </div>
            <div className="bg-[#FAF9F6] border border-[#E7E5E4] rounded-2xl p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C2410C] mb-1">
                Fit
              </p>
              <p className="text-sm font-semibold text-[#18181B]">
                True to Size, Relaxed Cut
              </p>
            </div>
            <div className="bg-[#FAF9F6] border border-[#E7E5E4] rounded-2xl p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C2410C] mb-1">
                Care
              </p>
              <p className="text-sm font-semibold text-[#18181B]">
                Machine Wash Cold
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 sm:mt-8 space-y-6">
          {/* Summary Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-2xl p-5">
            <div className="flex items-center gap-4">
              <span className="text-4xl font-extrabold text-[#18181B]">
                4.7
              </span>
              <div>
                <p className="text-sm font-bold text-[#18181B]">
                  ★★★★★{" "}
                  <span className="text-[#71717A] font-medium ml-1">
                    out of 5
                  </span>
                </p>
                <p className="text-xs text-[#71717A] mt-0.5">
                  Based on 122 verified purchases
                </p>
              </div>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold w-fit">
              96% would recommend
            </span>
          </div>

          {/* Review Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SAMPLE_REVIEWS.map((rev, idx) => (
              <div
                key={idx}
                className="bg-[#FAF9F6] border border-[#E7E5E4] rounded-2xl p-5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#18181B]">
                    {rev.name}
                  </span>
                  <span className="text-[11px] text-[#71717A]">{rev.date}</span>
                </div>
                <p className="text-xs text-[#C2410C] tracking-wider">
                  {"★".repeat(rev.rating)}
                  {"☆".repeat(5 - rev.rating)}
                </p>
                <p className="text-sm text-[#52525B] leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default DescriptionBox;

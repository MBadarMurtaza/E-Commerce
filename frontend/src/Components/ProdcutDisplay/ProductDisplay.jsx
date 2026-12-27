import React, { useContext, useState } from "react";
import star from "../Assets/star_icon.png";
import star_dul from "../Assets/star_dull_icon.png";
import { ShopContext } from "../../Context/ShopContext";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80";

const SIZES = ["S", "M", "L", "XL", "XXL"];

function ProductDisplay({
  image,
  name,
  old_price,
  new_price,
  id,
  category,
  stockQty,
}) {
  const { addToCart } = useContext(ShopContext);
  const [selectedSize, setSelectedSize] = useState("M");
  const [activeThumb, setActiveThumb] = useState(0);
  const [added, setAdded] = useState(false);

  const discount =
    old_price && old_price > new_price
      ? Math.round(((old_price - new_price) / old_price) * 100)
      : 0;

  const isLowStock = typeof stockQty === "number" && stockQty > 0 && stockQty < 20;
  const isOutOfStock = typeof stockQty === "number" && stockQty === 0;

  const handleAdd = () => {
    if (typeof addToCart === "function" && !isOutOfStock) {
      addToCart(id);
      setAdded(true);
      setTimeout(() => setAdded(false), 1400);
    }
  };

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  const displayCategory = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : "Collection";

  return (
    <div className="w-full flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">
      {/* Left: Image Gallery */}
      <div className="flex flex-col-reverse sm:flex-row gap-4 w-full lg:w-[52%]">
        {/* Thumbnails */}
        <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0">
          {[...Array(4)].map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveThumb(i)}
              className={`w-16 h-20 sm:w-20 sm:h-24 shrink-0 rounded-2xl overflow-hidden bg-[#F2F0EC] border-2 transition-all cursor-pointer ${
                activeThumb === i
                  ? "border-[#18181B] shadow-sm"
                  : "border-[#E7E5E4] opacity-75 hover:opacity-100"
              }`}
            >
              <img
                src={image || FALLBACK_IMAGE}
                alt={`${name} view ${i + 1}`}
                onError={handleImgError}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>

        {/* Main Image */}
        <div className="relative flex-1 rounded-3xl overflow-hidden bg-[#F2F0EC] border border-[#E7E5E4] aspect-4/5 max-h-140 w-full">
          <img
            src={image || FALLBACK_IMAGE}
            alt={name}
            onError={handleImgError}
            className="w-full h-full object-cover"
          />
          {discount > 0 && (
            <span className="absolute top-4 left-4 bg-[#18181B]/90 backdrop-blur-sm text-[#FAF9F6] text-xs font-semibold px-3 py-1.5 rounded-full">
              -{discount}% OFF
            </span>
          )}
        </div>
      </div>

      {/* Right: Product Info */}
      <div className="flex-1 w-full lg:w-[48%] space-y-6">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C]">
            {displayCategory}
          </p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#18181B] leading-tight">
            {name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-2 pt-1">
            <div className="flex items-center gap-0.5">
              {[...Array(4)].map((_, i) => (
                <img key={i} src={star} alt="star" className="w-4 h-4" />
              ))}
              <img src={star_dul} alt="star dull" className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold text-[#18181B]">4.0</span>
            <span className="text-xs text-[#71717A]">(122 reviews)</span>
          </div>
        </div>

        {/* Price & Stock */}
        <div className="flex flex-wrap items-center gap-3 pb-5 border-b border-[#E7E5E4]">
          <span className="text-2xl sm:text-3xl font-extrabold text-[#18181B]">
            ${new_price}
          </span>
          {old_price && old_price > new_price && (
            <span className="text-base sm:text-lg text-[#A1A1AA] line-through">
              ${old_price}
            </span>
          )}
          {isOutOfStock ? (
            <span className="ml-auto px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="ml-auto px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
              Only {stockQty} left
            </span>
          ) : (
            <span className="ml-auto px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              In Stock
            </span>
          )}
        </div>

        {/* Editorial Description */}
        <p className="text-[#52525B] text-sm sm:text-base leading-relaxed">
          Thoughtfully crafted for everyday comfort and effortless styling. Designed with clean tailoring and durable materials so it pairs seamlessly with the rest of your wardrobe.
        </p>

        {/* Interactive Size Selector */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#52525B]">
              Select Size
            </h2>
            <span className="text-xs font-semibold text-[#18181B]">
              Selected: {selectedSize}
            </span>
          </div>
          <div className="flex gap-2.5 flex-wrap">
            {SIZES.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`min-w-13 h-11 px-4 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#18181B] text-[#FAF9F6] border-[#18181B] shadow-sm"
                      : "bg-[#FAF9F6] text-[#18181B] border-[#E7E5E4] hover:border-[#18181B]"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Add to Cart Button */}
        <div className="pt-2">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAdd}
            className={`w-full sm:w-70 h-13 py-3.5 rounded-full text-sm font-semibold tracking-wide transition-colors duration-300 cursor-pointer shadow-sm ${
              isOutOfStock
                ? "bg-zinc-300 text-zinc-500 cursor-not-allowed"
                : added
                ? "bg-emerald-700 text-white"
                : "bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6]"
            }`}
          >
            {isOutOfStock
              ? "Out of Stock"
              : added
              ? "✓ Added to Cart"
              : "Add to Cart"}
          </button>
        </div>

        {/* Meta & Service Strip */}
        <div className="pt-5 border-t border-[#E7E5E4] space-y-2 text-xs sm:text-sm text-[#52525B]">
          <p>
            <span className="font-semibold text-[#18181B]">Category:</span>{" "}
            {displayCategory}
          </p>
          <p>
            <span className="font-semibold text-[#18181B]">Tags:</span> Modern,
            Editorial, Latest Drop
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-3 text-xs text-[#71717A] font-medium">
            <span>✓ Free shipping over $75</span>
            <span>✓ 30-day easy returns</span>
            <span>✓ Cash on Delivery available</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDisplay;

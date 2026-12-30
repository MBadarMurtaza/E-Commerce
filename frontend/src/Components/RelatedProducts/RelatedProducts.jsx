import React, { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";
import data_product from "../Assets/data";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80";

function RelatedProducts({ category, currentId }) {
  const shopCtx = useContext(ShopContext) || {};
  const allProducts = shopCtx.all_product || shopCtx.all_products || [];
  const addToCart = shopCtx.addToCart;

  const [addedId, setAddedId] = useState(null);

  const relatedList = useMemo(() => {
    const source = allProducts.length > 0 ? allProducts : data_product;
    const normalizedCat = (category || "").toLowerCase();

    const filtered = source.filter((item) => {
      const isNotCurrent = currentId ? item.id !== currentId : true;
      const matchesCat = normalizedCat
        ? (item.category || "").toLowerCase() === normalizedCat
        : true;
      return isNotCurrent && matchesCat;
    });

    // If fewer than 4 items match the category, fall back to other products
    const pool =
      filtered.length >= 4
        ? filtered
        : [
            ...filtered,
            ...source.filter(
              (item) =>
                item.id !== currentId &&
                !filtered.some((f) => f.id === item.id)
            ),
          ];

    return pool.slice(0, 4);
  }, [allProducts, category, currentId]);

  const handleQuickAdd = (id) => {
    if (typeof addToCart === "function") {
      addToCart(id);
      setAddedId(id);
      setTimeout(() => setAddedId(null), 1200);
    }
  };

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  if (relatedList.length === 0) return null;

  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {relatedList.map((item) => {
        const discount =
          item.old_price && item.old_price > item.new_price
            ? Math.round(
                ((item.old_price - item.new_price) / item.old_price) * 100
              )
            : 0;
        const isAdded = addedId === item.id;

        return (
          <div
            key={item.id || item._id}
            className="group bg-[#FAF9F6] border border-[#E7E5E4] rounded-2xl overflow-hidden hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <div className="relative h-64 bg-[#F2F0EC] overflow-hidden">
              <Link to={`/product/${item.id}`}>
                <img
                  src={item.image || FALLBACK_IMAGE}
                  alt={item.name}
                  onError={handleImgError}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </Link>

              {discount > 0 && (
                <span className="absolute top-3 left-3 bg-[#18181B]/85 backdrop-blur-sm text-[#FAF9F6] text-[11px] font-semibold px-2.5 py-1 rounded-full z-10">
                  -{discount}%
                </span>
              )}

              <button
                type="button"
                onClick={() => handleQuickAdd(item.id)}
                disabled={item.stockQty === 0}
                className={`absolute bottom-3 left-3 right-3 text-white text-xs uppercase tracking-wider font-semibold py-2.5 rounded-xl transition-all duration-300 cursor-pointer z-10 md:opacity-0 md:group-hover:opacity-100 md:translate-y-2 md:group-hover:translate-y-0 ${
                  item.stockQty === 0
                    ? "bg-zinc-500 cursor-not-allowed md:opacity-100! md:translate-y-0!"
                    : isAdded
                    ? "bg-emerald-700"
                    : "bg-[#18181B]/90 hover:bg-[#C2410C]"
                }`}
              >
                {item.stockQty === 0 ? "Out of Stock" : isAdded ? "✓ Added to Cart" : "+ Quick Add"}
              </button>
            </div>

            <div className="p-4 space-y-1.5">
              {item.category && (
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#71717A] font-semibold">
                  {item.category}
                </p>
              )}
              <Link to={`/product/${item.id}`}>
                <h3 className="text-sm font-semibold text-[#18181B] line-clamp-1 hover:text-[#C2410C] transition-colors">
                  {item.name}
                </h3>
              </Link>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-base font-bold text-[#18181B]">
                  ${item.new_price}
                </span>
                {item.old_price && (
                  <span className="text-xs text-[#A1A1AA] line-through">
                    ${item.old_price}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default RelatedProducts;
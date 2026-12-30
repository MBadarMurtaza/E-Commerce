import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80";

function NewCollections() {
  const shopCtx = useContext(ShopContext) || {};
  const addToCart = shopCtx.addToCart;

  const [newCollections, setNewCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    const fetchNewCollections = async () => {
      try {
        const response = await fetch(`${API_URL}/newcollection`);
        const data = await response.json();
        if (Array.isArray(data)) {
          setNewCollections(data);
        } else if (Array.isArray(data?.products)) {
          setNewCollections(data.products);
        }
      } catch (error) {
        console.error("Error fetching new collections:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNewCollections();
  }, []);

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

  return (
    <section className="w-full bg-[#FAF9F6] py-16 sm:py-20 px-4 sm:px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Editorial Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-[#E7E5E4]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
              Fresh Arrivals
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#18181B]">
              New Collections
            </h2>
          </div>

          <Link
            to="/men"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#18181B] hover:text-[#C2410C] transition-colors w-fit"
          >
            Explore All
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#E7E5E4] rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="h-72 bg-[#E7E5E4]/60" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3 w-16 bg-[#E7E5E4] rounded-full" />
                  <div className="h-4 w-3/4 bg-[#E7E5E4] rounded-full" />
                  <div className="h-4 w-1/3 bg-[#E7E5E4] rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : newCollections.length === 0 ? (
          <div className="bg-white border border-[#E7E5E4] rounded-3xl py-16 text-center text-sm text-[#71717A]">
            No new collection items available right now.
          </div>
        ) : (
          /* Product Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newCollections.map((item) => {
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
                  className="group bg-white border border-[#E7E5E4] rounded-2xl overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="relative h-72 bg-[#F2F0EC] overflow-hidden">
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
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#71717A] font-semibold">
                      {item.category || "New Arrival"}
                    </p>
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
        )}
      </div>
    </section>
  );
}

export default NewCollections;
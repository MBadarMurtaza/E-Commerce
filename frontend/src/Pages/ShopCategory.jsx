import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";
import ProductSearch from "../Components/ProductSearch/ProductSearch";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80";

function ShopCategory({ banner, category }) {
  const shopCtx = useContext(ShopContext) || {};
  const contextProducts = shopCtx.all_product || shopCtx.all_products || [];
  const addToCart = shopCtx.addToCart;

  const [products, setProducts] = useState(contextProducts);
  const [visibleCount, setVisibleCount] = useState(12);
  const [sortBy, setSortBy] = useState("default");
  const [addedId, setAddedId] = useState(null);

  // Sync with ShopContext
  useEffect(() => {
    if (Array.isArray(contextProducts) && contextProducts.length > 0) {
      setProducts(contextProducts);
    }
  }, [contextProducts]);

  // Fallback fetch if user lands directly on /men, /shoes, etc.
  useEffect(() => {
    if (contextProducts.length > 0) return;

    fetch(`${API_URL}/allproducts`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        } else if (Array.isArray(data?.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch((err) => console.error("Failed to load category products:", err));
  }, [contextProducts.length]);

  // Reset visible count & sort when switching categories
  useEffect(() => {
    setVisibleCount(12);
    setSortBy("default");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [category]);

  const filteredAndSorted = useMemo(() => {
    const normalizedCat = (category || "").toLowerCase();
    const list = products.filter(
      (item) => (item.category || "").toLowerCase() === normalizedCat
    );

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.new_price - b.new_price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.new_price - a.new_price);
    }
    if (sortBy === "name-asc") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [products, category, sortBy]);

  const displayedProducts = filteredAndSorted.slice(0, visibleCount);
  const categoryLabel = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : "Collection";

  const handleExploreMore = () => {
    setVisibleCount((prev) => prev + 12);
  };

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
    <div className="min-h-screen bg-[#FAF9F6] text-[#18181B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12">
        {/* Editorial Category Banner */}
        <div className="relative rounded-4xl overflow-hidden border border-[#E7E5E4] shadow-sm h-50 sm:h-65 md:h-75 mb-10 bg-[#18181B]">
          {banner && (
            <img
              src={banner}
              alt={`${categoryLabel} banner`}
              onError={handleImgError}
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
          )}
          <div className="absolute inset-0 bg-linear-to-r from-[#18181B]/80 via-[#18181B]/40 to-transparent" />
          <div className="relative z-10 h-full flex flex-col justify-center px-8 sm:px-12 text-[#FAF9F6] space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FDBA74]">
              Department
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              {categoryLabel}
            </h1>
            <p className="text-sm text-zinc-200 max-w-md">
              Explore {filteredAndSorted.length} curated styles in our{" "}
              {categoryLabel.toLowerCase()} collection.
            </p>
          </div>
        </div>

        <ProductSearch key={category} category={category} />

        {/* Toolbar: Count + Working Sort Dropdown */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white border border-[#E7E5E4] rounded-2xl px-5 py-3.5 mb-8 shadow-sm">
          <p className="text-sm text-[#52525B]">
            Showing{" "}
            <span className="font-bold text-[#18181B]">
              {displayedProducts.length}
            </span>{" "}
            of{" "}
            <span className="font-bold text-[#18181B]">
              {filteredAndSorted.length}
            </span>{" "}
            products
          </p>

          <div className="flex items-center gap-3">
            <label
              htmlFor="category-sort"
              className="text-xs font-semibold uppercase tracking-wider text-[#71717A]"
            >
              Sort by
            </label>
            <select
              id="category-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#FAF9F6] border border-[#E7E5E4] rounded-full px-4 py-2 text-sm font-medium text-[#18181B] outline-none focus:border-[#18181B] cursor-pointer transition-colors"
            >
              <option value="default">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A – Z</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {displayedProducts.length === 0 ? (
          <div className="bg-white border border-[#E7E5E4] rounded-3xl py-20 text-center space-y-3">
            <p className="text-lg font-bold text-[#18181B]">
              No products found in {categoryLabel}
            </p>
            <p className="text-sm text-[#71717A]">
              Check back soon or browse our other collections.
            </p>
            <Link
              to="/"
              className="inline-block mt-2 px-6 py-2.5 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-sm font-semibold transition-colors"
            >
              Back to Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedProducts.map((item) => {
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
                      {item.category}
                    </p>
                    <Link to={`/product/${item.id}`}>
                      <h3 className="text-sm font-semibold text-[#18181B] line-clamp-1 hover:text-[#C2410C] transition-colors">
                        {item.name}
                      </h3>
                    </Link>
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-[#18181B]">
                          ${item.new_price}
                        </span>
                        {item.old_price && (
                          <span className="text-xs text-[#A1A1AA] line-through">
                            ${item.old_price}
                          </span>
                        )}
                      </div>
                      {item.stockQty > 0 && item.stockQty < 20 && (
                        <span className="text-[11px] text-[#C2410C] font-medium">
                          {item.stockQty} left
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Load More Button */}
        {visibleCount < filteredAndSorted.length && (
          <div className="flex justify-center mt-14">
            <button
              type="button"
              onClick={handleExploreMore}
              className="px-10 py-3.5 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-sm font-semibold tracking-wide shadow-sm transition-colors duration-300 cursor-pointer"
            >
              Load More ({filteredAndSorted.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ShopCategory;
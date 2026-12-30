import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../../Context/ShopContext";

// Pass a category to search only that category, or nothing to search everything
function ProductSearch({ category }) {
  const { all_product = [] } = useContext(ShopContext) || {};
  const [query, setQuery] = useState("");

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = all_product.filter((item) => {
    const itemCategory = (item.category || "").toLowerCase();
    if (category && itemCategory !== category.toLowerCase()) return false;
    const text = `${item.name} ${itemCategory}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  return (
    <div className="mb-8">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={category ? `Search in ${category}...` : "Search all products..."}
        aria-label="Search products"
        className="w-full h-12 px-5 bg-white border border-[#E7E5E4] rounded-full text-sm text-[#18181B] shadow-sm outline-none focus:border-[#18181B]"
      />

      {words.length > 0 && (
        <div className="mt-3 bg-white border border-[#E7E5E4] rounded-2xl p-4">
          <p className="text-xs text-[#71717A] mb-3">
            {results.length} result(s) for “{query.trim()}”
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-h-112 overflow-y-auto">
            {results.map((item) => (
              <Link
                key={item.id}
                to={`/product/${item.id}`}
                onClick={() => window.scrollTo(0, 0)}
                className="block border border-[#E7E5E4] rounded-xl overflow-hidden hover:shadow-lg transition-shadow"
              >
                <img src={item.image} alt={item.name} className="w-full h-40 object-cover bg-[#F2F0EC]" />
                <div className="p-3">
                  <p className="text-sm font-semibold text-[#18181B] line-clamp-1">{item.name}</p>
                  <p className="text-sm font-bold text-[#C2410C]">${item.new_price}</p>
                  {item.stockQty === 0 && <p className="text-xs font-semibold text-red-700">Out of Stock</p>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductSearch;
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&q=80";

function ListProduct() {
  const [allproducts, setAllProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_URL}/allproducts`, {
          method: "GET",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        });
        const data = await res.json();
        if (Array.isArray(data)) {
          setAllProducts(data);
        } else if (Array.isArray(data?.products)) {
          setAllProducts(data.products);
        } else {
          setError("Could not load products.");
        }
      } catch {
        setError("Server error while loading products.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const Remove_Product = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}"?`)) {
      return;
    }

    setMessage("");
    setError("");
    try {
      const res = await fetch(`${API_URL}/removeproduct`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          "auth-token": sessionStorage.getItem("auth-token") || "",
        },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setAllProducts((prev) => prev.filter((item) => item.id !== id));
        setMessage(`"${name}" removed successfully.`);
      } else {
        setError(data.message || "Failed to remove product.");
      }
    } catch {
      setError("Server error while removing product.");
    }
  };

  const categories = useMemo(() => {
    const set = new Set(
      allproducts.map((p) => (p.category || "").toLowerCase()).filter(Boolean)
    );
    return ["all", ...Array.from(set)];
  }, [allproducts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allproducts.filter((item) => {
      const matchesCat =
        selectedCategory === "all" ||
        (item.category || "").toLowerCase() === selectedCategory;
      const matchesSearch =
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [allproducts, search, selectedCategory]);

  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4]">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
            Inventory
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
            All Products
          </h1>
          <p className="text-sm text-[#71717A] mt-1">
            Browse, filter, edit, and manage your store catalog.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="h-10 px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-full text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all w-full sm:w-56"
          />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-10 px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-full text-sm font-medium text-[#18181B] outline-none focus:border-[#18181B] cursor-pointer capitalize"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "all" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          <Link
            to="/admin/addproduct"
            className="px-5 py-2.5 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Inline Feedback Banners */}
      {message && (
        <div className="mb-5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Low Stock Warning */}
      {allproducts.some((p) => p.stockQty < 20) && (
        <div className="mb-5 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium flex flex-wrap items-center justify-between gap-3">
          <span>
            {allproducts.filter((p) => p.stockQty === 0).length} out of stock,{" "}
            {allproducts.filter((p) => p.stockQty > 0 && p.stockQty < 20).length} low on stock (under 20).
          </span>
          <button type="button" onClick={() => setLowOnly(!lowOnly)} className="underline font-semibold cursor-pointer">
            {lowOnly ? "Show all products" : "Show only these"}
          </button>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-7 h-7 border-2 border-[#E7E5E4] border-t-[#C2410C] rounded-full animate-spin mx-auto" />
          <p className="text-sm text-[#71717A]">Loading products...</p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-16 text-center bg-[#FAF9F6] rounded-2xl border border-[#E7E5E4] space-y-2">
          <h2 className="text-lg font-bold text-[#18181B]">No products found</h2>
          <p className="text-sm text-[#71717A]">
            {search || selectedCategory !== "all"
              ? "Try adjusting your search or category filter."
              : "Add your first product to see it listed here."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E7E5E4] text-[#71717A] text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 pr-4">Product</th>
                <th className="py-3.5 pr-4">Category</th>
                <th className="py-3.5 pr-4">Old Price</th>
                <th className="py-3.5 pr-4">Offer Price</th>
                <th className="py-3.5 pr-4">Stock</th>
                <th className="py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F0EC]">
              {(lowOnly && allproducts.some((p) => p.stockQty < 20) ? filteredProducts.filter((p) => p.stockQty < 20) : filteredProducts).map((item) => {
                const isLowStock =
                  typeof item.stockQty === "number" && item.stockQty < 20;

                return (
                  <tr
                    key={item.id || item._id}
                    className="hover:bg-[#FAF9F6] transition-colors"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3 min-w-50">
                        <img
                          src={item.image || FALLBACK_IMAGE}
                          alt={item.name}
                          onError={handleImgError}
                          className="w-12 h-12 object-cover rounded-xl border border-[#E7E5E4] bg-[#F2F0EC] shrink-0"
                        />
                        <span className="font-semibold text-[#18181B] line-clamp-1">
                          {item.name}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 pr-4">
                      <span className="px-2.5 py-1 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-[11px] font-semibold text-[#52525B] capitalize">
                        {item.category}
                      </span>
                    </td>

                    <td className="py-3.5 pr-4 text-[#A1A1AA] line-through">
                      ${item.old_price}
                    </td>

                    <td className="py-3.5 pr-4 font-bold text-[#18181B]">
                      ${item.new_price}
                    </td>

                    <td className="py-3.5 pr-4">
                      {item.stockQty !== undefined && item.stockQty !== null ? (
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            isLowStock
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}
                        >
                          {item.stockQty} in stock
                        </span>
                      ) : (
                        <span className="text-[#A1A1AA]">—</span>
                      )}
                    </td>

                    <td className="py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/admin/update/${item.id}`}
                          className="px-3.5 py-1.5 rounded-full bg-white border border-[#D6D3D1] hover:border-[#18181B] text-[#18181B] text-xs font-semibold transition-colors"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => Remove_Product(item.id, item.name)}
                          className="px-3.5 py-1.5 rounded-full bg-red-50 hover:bg-[#C2410C] text-red-700 hover:text-white border border-red-200 hover:border-[#C2410C] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ListProduct;
import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import upload_area from "../Assets/upload_area.svg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const DEFAULT_CATEGORIES = [
  { name: "women", slug: "women" },
  { name: "men", slug: "men" },
  { name: "kid", slug: "kid" },
  { name: "shoes", slug: "shoes" },
  { name: "accessories", slug: "accessories" },
];

function UpdateProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [image, setImage] = useState(null);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [productDetails, setProductDetails] = useState({
    name: "",
    image: "",
    category: "",
    new_price: "",
    old_price: "",
    stockQty: "",
  });

  // Load dynamic categories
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

  // Fetch existing product details
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_URL}/product/${id}`);
        const data = await res.json();
        if (data.success && data.product) {
          setProductDetails({
            name: data.product.name || "",
            image: data.product.image || "",
            category: (data.product.category || "").toLowerCase(),
            new_price: data.product.new_price ?? "",
            old_price: data.product.old_price ?? "",
            stockQty: data.product.stockQty ?? "",
          });
        } else {
          setError("Product not found.");
          setTimeout(() => navigate("/admin/listproduct"), 1500);
        }
      } catch (err) {
        console.error("Error fetching product:", err);
        setError("Server error while loading product details.");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const changeHandler = (e) => {
    setError("");
    setSuccess("");
    setProductDetails({ ...productDetails, [e.target.name]: e.target.value });
  };

  const imageHandler = (e) => {
    const file = e.target.files[0];
    if (file) {
      setError("");
      setImage(file);
    }
  };

  const Update_Product = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!productDetails.name.trim()) {
      setError("Please enter a product title.");
      return;
    }
    if (!productDetails.old_price || !productDetails.new_price) {
      setError("Please enter both regular price and offer price.");
      return;
    }
    const stock = Number(productDetails.stockQty);
    if (productDetails.stockQty === "" || !Number.isInteger(stock) || stock < 0) {
      setError("Please enter the stock as a whole number, 0 or more.");
      return;
    }
    if (!productDetails.category) {
      setError("Please select a category.");
      return;
    }

    setSaving(true);
    try {
      const updatedProduct = {
        ...productDetails,
        name: productDetails.name.trim(),
      };

      // If new image selected, upload first
      if (image) {
        const formData = new FormData();
        formData.append("product", image);

        const uploadRes = await fetch(`${API_URL}/upload`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "auth-token": sessionStorage.getItem("auth-token") || "",
          },
          body: formData,
        });
        const uploadData = await uploadRes.json();

        if (uploadData.success) {
          updatedProduct.image = uploadData.image_url;
        } else {
          setError(uploadData.message || "Image upload failed.");
          return;
        }
      }

      const res = await fetch(`${API_URL}/updateproduct/${id}`, {
        method: "PUT",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        "auth-token": sessionStorage.getItem("auth-token") || "",
        },
        body: JSON.stringify(updatedProduct),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess("Product updated successfully!");
        setTimeout(() => navigate("/admin/listproduct"), 900);
      } else {
        setError(data.message || "Failed to update product.");
      }
    } catch (err) {
      console.error("Update error:", err);
      setError("Server error while updating product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#E7E5E4] rounded-4xl py-24 text-center space-y-3 shadow-sm max-w-3xl mx-auto">
        <div className="w-7 h-7 border-2 border-[#E7E5E4] border-t-[#C2410C] rounded-full animate-spin mx-auto" />
        <p className="text-sm text-[#71717A]">Loading product details...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-white border border-[#E7E5E4] rounded-4xl shadow-sm p-6 sm:p-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
              Inventory
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
              Update Product
            </h2>
            <p className="text-sm text-[#71717A] mt-1">
              Modify pricing, category, stock, or replace the product image.
            </p>
          </div>
          <Link
            to="/admin/listproduct"
            className="px-4 py-2 rounded-full bg-[#FAF9F6] border border-[#E7E5E4] hover:border-[#18181B] text-xs font-semibold text-[#18181B] transition-colors w-fit"
          >
            ← Back to List
          </Link>
        </div>

        {/* Inline Feedback Banners */}
        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
            {success}
          </div>
        )}

        <form onSubmit={Update_Product} className="space-y-5">
          {/* Product Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
              Product Title
            </label>
            <input
              type="text"
              name="name"
              placeholder="e.g. Classic Wool Overcoat"
              value={productDetails.name}
              onChange={changeHandler}
              className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
            />
          </div>

          {/* Prices & Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
                Regular Price ($)
              </label>
              <input
                type="number"
                name="old_price"
                placeholder="e.g. 120"
                value={productDetails.old_price}
                onChange={changeHandler}
                className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
                Offer Price ($)
              </label>
              <input
                type="number"
                name="new_price"
                placeholder="e.g. 85"
                value={productDetails.new_price}
                onChange={changeHandler}
                className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
                Stock Qty
              </label>
              <input
                type="number"
                name="stockQty"
                min="0"
                step="1"
                placeholder="e.g. 50"
                value={productDetails.stockQty}
                onChange={changeHandler}
                className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Dynamic Category */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
              Category
            </label>
            <select
              name="category"
              value={productDetails.category}
              onChange={changeHandler}
              className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all cursor-pointer"
            >
              <option value="" disabled>
                Choose a category
              </option>
              {categories.map((cat) => {
                const slug = (cat.slug || cat.name).toLowerCase();
                const label =
                  cat.name.charAt(0).toUpperCase() + cat.name.slice(1);
                return (
                  <option key={cat._id || slug} value={slug}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
              Product Image
            </label>
            <label
              htmlFor="file-input"
              className="cursor-pointer flex flex-col items-center justify-center bg-[#FAF9F6] border-2 border-dashed border-[#D6D3D1] hover:border-[#C2410C] rounded-2xl p-6 w-full transition-colors"
            >
              <img
                src={
                  image
                    ? URL.createObjectURL(image)
                    : productDetails.image || upload_area
                }
                alt="Preview"
                className="w-36 h-36 object-cover rounded-xl border border-[#E7E5E4] shadow-sm mb-3"
              />
              <span className="text-xs font-semibold text-[#C2410C]">
                {image
                  ? "New image selected — click to change"
                  : "Click to replace current image"}
              </span>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={imageHandler}
              id="file-input"
              name="file-input"
              hidden
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 h-12 rounded-full bg-[#18181B] hover:bg-[#C2410C] disabled:bg-zinc-400 text-[#FAF9F6] text-sm font-semibold shadow-sm transition-colors duration-300 cursor-pointer"
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
            <Link
              to="/admin/listproduct"
              className="sm:w-36 h-12 flex items-center justify-center rounded-full bg-white border border-[#D6D3D1] hover:border-[#18181B] text-[#18181B] text-sm font-semibold transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UpdateProduct;
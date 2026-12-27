import React, { useEffect, useState } from "react";
import upload_area from "../Assets/upload_area.svg";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const DEFAULT_CATEGORIES = [
  { name: "women", slug: "women" },
  { name: "men", slug: "men" },
  { name: "kid", slug: "kid" },
  { name: "shoes", slug: "shoes" },
  { name: "accessories", slug: "accessories" },
];

function AddProduct() {
  const [image, setImage] = useState(null);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(false);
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

  // Load dynamic categories from backend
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

  const imageHandler = (e) => {
    const file = e.target.files[0];
    if (file) {
      setError("");
      setImage(file);
    }
  };

  const changeHandler = (e) => {
    setError("");
    setSuccess("");
    setProductDetails({ ...productDetails, [e.target.name]: e.target.value });
  };

  const Add_Product = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!productDetails.name.trim()) {
      setError("Please enter a product title.");
      return;
    }
    if (!productDetails.old_price || !productDetails.new_price) {
      setError("Please enter both the regular price and offer price.");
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
    if (!image) {
      setError("Please upload a product image.");
      return;
    }

    setLoading(true);
    try {
      // 1. Upload image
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

      if (!uploadData.success) {
        setError(uploadData.message || "Image upload failed.");
        return;
      }

      // 2. Save product
      const product = {
        ...productDetails,
        name: productDetails.name.trim(),
        image: uploadData.image_url,
      };

      const addRes = await fetch(`${API_URL}/addproduct`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        "auth-token": sessionStorage.getItem("auth-token") || "",
        },
        body: JSON.stringify(product),
      });
      const addData = await addRes.json();

      if (addData.success) {
        setSuccess("Product added successfully!");
        setProductDetails({
          name: "",
          image: "",
          category: "",
          new_price: "",
          old_price: "",
          stockQty: "",
        });
        setImage(null);
      } else {
        setError(addData.message || "Failed to add product.");
      }
    } catch (err) {
      console.error("Add product error:", err);
      setError("Unable to reach the server. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-white border border-[#E7E5E4] rounded-4xl shadow-sm p-6 sm:p-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
            Catalog
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
            Add New Product
          </h2>
          <p className="text-sm text-[#71717A] mt-1">
            Fill in the details below to publish a new item to your storefront.
          </p>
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

        <form onSubmit={Add_Product} className="space-y-5">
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

          {/* Prices */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

          {/* Stock Quantity */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
              Stock Quantity
            </label>
            <input
              type="number"
              min="0"
              step="1"
              name="stockQty"
              value={productDetails.stockQty}
              onChange={changeHandler}
              placeholder="e.g. 50"
              className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
            />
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
              {image ? (
                <div className="flex flex-col items-center gap-3">
                  <img
                    src={URL.createObjectURL(image)}
                    alt="Preview"
                    className="w-36 h-36 object-cover rounded-xl border border-[#E7E5E4] shadow-sm"
                  />
                  <span className="text-xs font-semibold text-[#C2410C]">
                    Click to replace image
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 py-4">
                  <img
                    src={upload_area}
                    alt="Upload"
                    className="w-14 h-14 opacity-70"
                  />
                  <p className="text-sm font-medium text-[#52525B]">
                    Click to upload product image
                  </p>
                  <p className="text-xs text-[#A1A1AA]">PNG, JPG or WEBP</p>
                </div>
              )}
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

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-2 rounded-full bg-[#18181B] hover:bg-[#C2410C] disabled:bg-zinc-400 text-[#FAF9F6] text-sm font-semibold shadow-sm transition-colors duration-300 cursor-pointer"
          >
            {loading ? "Uploading & Publishing..." : "Publish Product"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddProduct;
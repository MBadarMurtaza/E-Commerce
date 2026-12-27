import React, { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchCategories = async () => {
    const token = sessionStorage.getItem("auth-token");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/categories`, {
        headers: { "auth-token": token || "" },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.categories)) {
        setCategories(data.categories);
      } else if (Array.isArray(data)) {
        setCategories(data);
      } else {
        setError(data.message || "Could not load categories.");
      }
    } catch {
      setError("Server error while loading categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    if (!name.trim()) {
      setError("Please enter a category name.");
      return;
    }

    const token = sessionStorage.getItem("auth-token");
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/admin/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "auth-token": token || "",
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCategories((prev) => [...prev, data.category]);
        setName("");
        setDescription("");
        setMessage(`Category "${data.category.name}" created successfully!`);
      } else {
        setError(data.message || "Failed to create category.");
      }
    } catch {
      setError("Server error while creating category.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, catName) => {
    if (!window.confirm(`Delete category "${catName}" and ALL its products? This cannot be undone.`)) return;
    setMessage("");
    setError("");
    const token = sessionStorage.getItem("auth-token");

    try {
      const res = await fetch(`${API_URL}/api/admin/categories/${id}`, {
        method: "DELETE",
        headers: { "auth-token": token || "" },
      });
      const data = await res.json();
      if (data.success) {
        setCategories((prev) => prev.filter((c) => c._id !== id));
        setMessage(`Category "${catName}" and ${data.deletedProducts} product(s) deleted.`);
      } else {
        setError(data.message || "Could not delete category.");
      }
    } catch {
      setError("Server error while deleting category.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Form Card */}
      <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4] max-w-3xl">
        <div className="mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
            Departments
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#18181B]">
            Manage Categories
          </h1>
          <p className="text-sm text-[#71717A] mt-1">
            Categories created here automatically appear in your storefront Navbar and filters.
          </p>
        </div>

        {message && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
                Category Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setError("");
                  setName(e.target.value);
                }}
                placeholder="e.g. Shoes"
                required
                className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#52525B] mb-1.5">
                Short Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description"
                className="h-12 w-full px-4 bg-[#FAF9F6] border border-[#E7E5E4] rounded-xl text-sm text-[#18181B] outline-none focus:border-[#18181B] focus:bg-white transition-all"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-7 py-3 rounded-full bg-[#18181B] hover:bg-[#C2410C] disabled:bg-zinc-400 text-[#FAF9F6] text-sm font-semibold transition-colors duration-300 cursor-pointer shadow-sm"
          >
            {submitting ? "Adding..." : "+ Add Category"}
          </button>
        </form>
      </div>

      {/* Category List Card */}
      <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4] overflow-x-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold tracking-tight text-[#18181B]">
            Existing Categories
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-xs font-semibold text-[#52525B]">
            {categories.length} total
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#71717A]">
            Loading categories...
          </div>
        ) : categories.length === 0 ? (
          <div className="py-12 text-center bg-[#FAF9F6] rounded-2xl border border-[#E7E5E4] text-sm text-[#71717A]">
            No categories found. Add your first category above.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E7E5E4] text-[#71717A] text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 pr-4">Name</th>
                <th className="py-3.5 pr-4">Slug</th>
                <th className="py-3.5 pr-4">Description</th>
                <th className="py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F0EC]">
              {categories.map((cat) => (
                <tr
                  key={cat._id}
                  className="hover:bg-[#FAF9F6] transition-colors"
                >
                  <td className="py-4 pr-4 font-semibold text-[#18181B] capitalize">
                    {cat.name}
                  </td>
                  <td className="py-4 pr-4">
                    <span className="px-2.5 py-1 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] font-mono text-xs text-[#52525B]">
                      {cat.slug || cat.name.toLowerCase()}
                    </span>
                  </td>
                  <td className="py-4 pr-4 text-[#52525B]">
                    {cat.description || "—"}
                  </td>
                  <td className="py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(cat._id, cat.name)}
                      className="px-3.5 py-1.5 rounded-full bg-red-50 hover:bg-[#C2410C] text-red-700 hover:text-white border border-red-200 hover:border-[#C2410C] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Categories;

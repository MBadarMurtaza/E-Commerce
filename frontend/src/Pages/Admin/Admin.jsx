import React, { useState } from "react";
import { Routes, Route, Link, useLocation } from "react-router-dom";
import Sidebar from "../../Components/Admin/Sidebar/Sidebar";
import AddProduct from "../../Components/Admin/AddProduct/AddProduct";
import ListProduct from "../../Components/Admin/ListProduct/ListProduct";
import UpdateProduct from "../../Components/Admin/UpdateProduct/UpdateProduct";
import Reports from "../../Components/Admin/Reports/Reports";
import CreateAdmin from "../../Components/Admin/CreateAdmin/CreateAdmin";
import Orders from "../../Components/Admin/Orders/Orders";
import Customers from "../../Components/Admin/Customers/Customers";
import Payments from "../../Components/Admin/Payments/Payments";
import Categories from "../../Components/Admin/Categories/Categories";

const PAGE_META = {
  "/admin": { title: "All Products", subtitle: "Manage your store inventory" },
  "/admin/": { title: "All Products", subtitle: "Manage your store inventory" },
  "/admin/listproduct": { title: "All Products", subtitle: "Manage your store inventory" },
  "/admin/addproduct": { title: "Add Product", subtitle: "Create a new catalog item" },
  "/admin/reports": { title: "Reports & Analytics", subtitle: "Revenue, orders, and performance insights" },
  "/admin/create-admin": { title: "Create Admin", subtitle: "Add a new administrator account" },
  "/admin/orders": { title: "Orders", subtitle: "Track and update customer orders" },
  "/admin/customers": { title: "Customers", subtitle: "View and manage registered shoppers" },
  "/admin/payments": { title: "Payments", subtitle: "Review completed transactions" },
  "/admin/categories": { title: "Categories", subtitle: "Organize dynamic storefront departments" },
};

function Admin() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isUpdateRoute = location.pathname.startsWith("/admin/update/");
  const meta = isUpdateRoute
    ? { title: "Update Product", subtitle: "Edit product details, pricing, and stock" }
    : PAGE_META[location.pathname] || {
        title: "Admin Dashboard",
        subtitle: "Manage your Shopper storefront",
      };

  return (
    <div className="flex h-screen bg-[#FAF9F6] text-[#18181B] overflow-hidden">
      {/* Mobile Overlay Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#18181B]/50 backdrop-blur-xs z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-[#18181B] text-[#FAF9F6] border-r border-white/10 transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 ease-in-out md:translate-x-0 md:static z-40 shrink-0 flex flex-col shadow-xl md:shadow-none`}
      >
        <div onClick={() => setIsOpen(false)} className="h-full overflow-y-auto">
          <Sidebar />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar (Desktop + Mobile) */}
        <header className="bg-white/90 backdrop-blur-md border-b border-[#E7E5E4] px-4 sm:px-8 h-16 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label="Toggle sidebar"
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-xl border border-[#E7E5E4] text-[#18181B] hover:bg-[#F2F0EC] transition-colors cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#18181B] truncate">
                {meta.title}
              </h1>
              <p className="hidden sm:block text-xs text-[#71717A] truncate">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-[11px] font-semibold text-[#52525B]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C2410C]" />
              Admin Mode
            </span>
            <Link
              to="/"
              className="px-4 py-1.5 rounded-full bg-[#18181B] hover:bg-[#C2410C] text-[#FAF9F6] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              View Store →
            </Link>
          </div>
        </header>

        {/* Scrollable Route Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route path="/" element={<ListProduct />} />
              <Route path="addproduct" element={<AddProduct />} />
              <Route path="listproduct" element={<ListProduct />} />
              <Route path="update/:id" element={<UpdateProduct />} />
              <Route path="reports" element={<Reports />} />
              <Route path="create-admin" element={<CreateAdmin />} />
              <Route path="orders" element={<Orders />} />
              <Route path="customers" element={<Customers />} />
              <Route path="payments" element={<Payments />} />
              <Route path="categories" element={<Categories />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Admin;

import React from "react";
import { Link } from "react-router-dom";

function BreadCrumps({ name, category }) {
  const slug = (category || "").toLowerCase();
  const displayCategory = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : "Collection";

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#71717A] py-2"
    >
      <Link
        to="/"
        className="hover:text-[#C2410C] transition-colors uppercase tracking-[0.12em] text-[11px] font-semibold"
      >
        Home
      </Link>

      <span aria-hidden="true" className="text-[#D6D3D1]">
        /
      </span>

      <Link
        to={slug ? `/${slug}` : "/"}
        className="hover:text-[#C2410C] transition-colors uppercase tracking-[0.12em] text-[11px] font-semibold"
      >
        {displayCategory}
      </Link>

      <span aria-hidden="true" className="text-[#D6D3D1]">
        /
      </span>

      <span className="text-[#18181B] font-semibold truncate max-w-45 sm:max-w-sm">
        {name}
      </span>
    </nav>
  );
}

export default BreadCrumps;

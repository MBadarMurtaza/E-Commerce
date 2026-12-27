import React, { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const COLORS = ["#C2410C", "#18181B", "#2563EB", "#059669", "#D97706", "#7C3AED", "#DB2777", "#0891B2", "#65A30D", "#A8A29E"];

// After the fixed colors run out, generate a new hue for each category
const getColor = (i) => COLORS[i] || `hsl(${(i * 137.5) % 360}, 65%, 45%)`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-[#18181B] text-[#FAF9F6] px-3.5 py-2.5 rounded-xl shadow-lg border border-white/10 text-xs">
      {label && <p className="font-semibold text-[#FDBA74] mb-1">{label}</p>}
      {payload.map((entry, idx) => (
        <p key={idx} className="font-medium">
          {entry.name === "value" ? "Revenue" : entry.name}:{" "}
          <span className="font-bold">
            ${Number(entry.value).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
        </p>
      ))}
    </div>
  );
};

function Reports() {
  const [monthlySales, setMonthlySales] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [categoryRevenue, setCategoryRevenue] = useState([]);
  const [priceAudits, setPriceAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      const token = sessionStorage.getItem("auth-token");
      const headers = {
        Accept: "application/json",
        "auth-token": token || "",
      };

      try {
        const [salesRes, topRes, catRes, auditRes] = await Promise.all([
          fetch(`${API_URL}/api/reports/monthly-sales`, { headers }),
          fetch(`${API_URL}/api/reports/top-products`, { headers }),
          fetch(`${API_URL}/api/reports/category-revenue`, { headers }),
          fetch(`${API_URL}/api/reports/price-audits`, { headers }),
        ]);

        if (!salesRes.ok) {
          throw new Error("Admin access required or server unavailable.");
        }

        const [salesData, topData, catData, auditData] = await Promise.all([
          salesRes.json(),
          topRes.json(),
          catRes.json(),
          auditRes.json(),
        ]);

        setMonthlySales(
          salesData.map((m) => ({
            month: m._id,
            revenue: Number(m.totalRevenue.toFixed(2)),
            orders: m.orderCount,
          }))
        );
        setTopProducts(
          topData.map((p) => ({
            name: p.name,
            qtySold: p.totalQtySold,
            revenue: Number(p.revenue.toFixed(2)),
          }))
        );
        setCategoryRevenue(
          catData.map((c) => ({
            name: c._id.charAt(0).toUpperCase() + c._id.slice(1),
            value: Number(c.revenue.toFixed(2)),
            unitsSold: c.unitsSold,
          }))
        );
        setPriceAudits(auditData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-[#E7E5E4] rounded-4xl py-24 text-center space-y-3 shadow-sm">
        <div className="w-7 h-7 border-2 border-[#E7E5E4] border-t-[#C2410C] rounded-full animate-spin mx-auto" />
        <p className="text-sm text-[#71717A]">Loading analytics dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-lg mx-auto mt-10 bg-red-50 border border-red-200 rounded-4xl text-center">
        <p className="text-red-700 font-semibold text-sm">{error}</p>
      </div>
    );
  }

  const totalRevenue = monthlySales.reduce((sum, m) => sum + m.revenue, 0);
  const totalOrders = monthlySales.reduce((sum, m) => sum + m.orders, 0);
  const totalUnitsSold = categoryRevenue.reduce((sum, c) => sum + c.unitsSold, 0);
  const topCategory = categoryRevenue.find((c) => c.value > 0)?.name || "—";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C] mb-1">
            Performance
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
            Analytics & Sales Reports
          </h1>
          <p className="text-sm text-[#71717A] mt-1">
            Live data powered by MongoDB Aggregation Pipelines
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 w-fit">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
          Live Database Stats
        </span>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#E7E5E4]">
          <div className="w-6 h-0.5 bg-[#C2410C] mb-3" />
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#71717A]">
            Total Revenue
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#18181B] tracking-tight">
            ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#E7E5E4]">
          <div className="w-6 h-0.5 bg-[#18181B] mb-3" />
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#71717A]">
            Total Orders
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#18181B] tracking-tight">
            {totalOrders}
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#E7E5E4]">
          <div className="w-6 h-0.5 bg-[#78716C] mb-3" />
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#71717A]">
            Units Sold
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#18181B] tracking-tight">
            {totalUnitsSold}
          </p>
        </div>

        <div className="bg-[#18181B] p-6 rounded-3xl shadow-sm border border-white/10 text-[#FAF9F6]">
          <div className="w-6 h-0.5 bg-[#FDBA74] mb-3" />
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">
            Top Category
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#FDBA74] tracking-tight">
            {topCategory}
          </p>
        </div>
      </div>

      {/* Charts Row 1: Monthly Sales Area Chart + Category Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4]">
          <h2 className="text-base font-bold text-[#18181B] mb-5">
            Monthly Revenue Trend
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySales}>
                <defs>
                  <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C2410C" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#C2410C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#71717A" }} />
                <YAxis tick={{ fontSize: 12, fill: "#71717A" }} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#C2410C"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4]">
          <h2 className="text-base font-bold text-[#18181B] mb-5">
            Revenue by Category
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryRevenue}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {categoryRevenue.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={getColor(idx)}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  wrapperStyle={{ fontSize: "12px", color: "#52525B" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Top Selling Products Bar Chart */}
      <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4]">
        <h2 className="text-base font-bold text-[#18181B] mb-5">
          Top Selling Products (Revenue)
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={topProducts}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
              <XAxis type="number" tick={{ fontSize: 12, fill: "#71717A" }} />
              <YAxis
                dataKey="name"
                type="category"
                width={150}
                tick={{ fontSize: 12, fill: "#18181B" }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="revenue"
                name="Revenue"
                fill="#18181B"
                radius={[0, 8, 8, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Price Audits Table */}
      <div className="bg-white p-6 sm:p-8 rounded-4xl shadow-sm border border-[#E7E5E4] overflow-x-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-[#18181B]">
            Recent Price Audits
          </h2>
          <span className="px-3 py-1 rounded-full bg-[#F2F0EC] border border-[#E7E5E4] text-xs font-semibold text-[#52525B]">
            {priceAudits.length} records
          </span>
        </div>

        {priceAudits.length === 0 ? (
          <div className="py-12 text-center bg-[#FAF9F6] rounded-2xl border border-[#E7E5E4] text-sm text-[#71717A]">
            No recent price changes recorded.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E7E5E4] text-[#71717A] text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3.5 pr-4">Product</th>
                <th className="py-3.5 pr-4">Old Price</th>
                <th className="py-3.5 pr-4">New Price</th>
                <th className="py-3.5 pr-4">Changed By</th>
                <th className="py-3.5 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F0EC]">
              {priceAudits.map((a) => (
                <tr
                  key={a._id}
                  className="hover:bg-[#FAF9F6] transition-colors"
                >
                  <td className="py-4 pr-4 font-semibold text-[#18181B]">
                    {a.productName}
                  </td>
                  <td className="py-4 pr-4 text-[#A1A1AA] line-through">
                    ${a.oldPrice}
                  </td>
                  <td className="py-4 pr-4">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ${a.newPrice}
                    </span>
                  </td>
                  <td className="py-4 pr-4 text-[#52525B]">{a.changedBy}</td>
                  <td className="py-4 text-right text-[#71717A]">
                    {new Date(a.changedAt).toLocaleDateString()}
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

export default Reports;

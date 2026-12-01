import React, { useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { HISTORICAL_REVENUE_SERIES } from '../initialData';
import {
  Expense,
  Order,
  Product,
  ShopSettings,
  TimeRangeFilter,
} from '../types';
import {
  computeSalesAnalytics,
  filterByTimeRange,
  formatINR,
} from '../utils/calculations';
import {
  exportAnalyticsReportPDF,
  exportReportSpreadsheet,
} from '../utils/pdfInvoice';

interface SalesAnalyticsViewProps {
  orders: Order[];
  expenses: Expense[];
  products: Product[];
  settings: ShopSettings;
  mode: 'analytics' | 'reports';
}

const CHART_COLORS = ['#6B1F32', '#3B241C', '#39845A', '#D9C3A5', '#8C3B4F'];

export const SalesAnalyticsView: React.FC<SalesAnalyticsViewProps> = ({
  orders,
  expenses,
  products,
  settings,
  mode,
}) => {
  const [range, setRange] = useState<TimeRangeFilter>('monthly');

  const filteredOrders = filterByTimeRange(orders, range);
  const filteredExpenses = filterByTimeRange(expenses, range);
  const metrics = computeSalesAnalytics(
    filteredOrders,
    filteredExpenses,
    products
  );

  const chartSeries = HISTORICAL_REVENUE_SERIES[range];

  return (
    <div className="space-y-6">
      {/* Top Header, Period Filter & Export Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#D9C3A5]/60">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B241C]">
            {mode === 'analytics'
              ? 'Sales Analytics & Beverage Intelligence'
              : 'Financial Statements & Exportable Reports'}
          </h1>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            Gross & net profit statements, category velocity, slow-moving items,
            and payment channel audits
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Period Switcher */}
          <div className="flex items-center bg-[#F8F3E9] p-1 rounded-xl border border-[#D9C3A5]/60">
            {(['daily', 'weekly', 'monthly', 'yearly'] as TimeRangeFilter[]).map(
              (r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    range === r
                      ? 'bg-[#6B1F32] text-white'
                      : 'text-[#3B241C] hover:bg-[#D9C3A5]/30'
                  }`}
                >
                  {r}
                </button>
              )
            )}
          </div>

          {/* Export Buttons: PDF, Excel, CSV */}
          <button
            type="button"
            onClick={() => exportAnalyticsReportPDF(metrics, range, settings)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6B1F32] hover:bg-[#551727] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={() =>
              exportReportSpreadsheet(filteredOrders, metrics, 'excel')
            }
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3B241C] hover:bg-[#261712] text-[#F8F3E9] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Export Excel
          </button>
          <button
            type="button"
            onClick={() =>
              exportReportSpreadsheet(filteredOrders, metrics, 'csv')
            }
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#3B241C]/30 hover:bg-[#F8F3E9] text-[#3B241C] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* 6 Core Financial & Transaction Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60">
          <p className="text-xs text-[#252525]/70">Total Revenue</p>
          <p className="font-mono-num text-xl font-bold text-[#3B241C] mt-1">
            {formatINR(metrics.totalRevenue)}
          </p>
          <p className="text-[11px] text-[#39845A] mt-0.5 capitalize">
            {range} gross receipts
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60">
          <p className="text-xs text-[#252525]/70">Total Expenses</p>
          <p className="font-mono-num text-xl font-bold text-[#D9534F] mt-1">
            {formatINR(metrics.totalExpenses)}
          </p>
          <p className="text-[11px] text-[#252525]/60 mt-0.5">
            Operating + raw material
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60">
          <p className="text-xs text-[#252525]/70">Gross Profit</p>
          <p className="font-mono-num text-xl font-bold text-[#39845A] mt-1">
            {formatINR(metrics.grossProfit)}
          </p>
          <p className="text-[11px] text-[#252525]/60 mt-0.5">
            COGS: {formatINR(metrics.totalCOGS)}
          </p>
        </div>

        <div className="bg-[#3B241C] text-[#F8F3E9] p-4 rounded-2xl">
          <p className="text-xs text-[#D9C3A5]">Net Profit</p>
          <p className="font-mono-num text-xl font-bold text-white mt-1">
            {formatINR(metrics.netProfit)}
          </p>
          <p className="text-[11px] text-[#D9C3A5] mt-0.5">
            After operating expenses
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60">
          <p className="text-xs text-[#252525]/70">Transactions</p>
          <p className="font-mono-num text-xl font-bold text-[#3B241C] mt-1">
            {metrics.totalOrdersCount}
          </p>
          <p className="text-[11px] text-[#252525]/60 mt-0.5">
            Completed POS bills
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60">
          <p className="text-xs text-[#252525]/70">Average Order Value</p>
          <p className="font-mono-num text-xl font-bold text-[#6B1F32] mt-1">
            {formatINR(metrics.averageOrderValue)}
          </p>
          <p className="text-[11px] text-[#252525]/60 mt-0.5">
            Per guest ticket
          </p>
        </div>
      </div>

      {/* Charts Row: Revenue Trend & Payment Method Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-[#D9C3A5]/60">
          <h2 className="font-display text-lg font-bold text-[#3B241C] mb-1">
            Period Revenue & Order Volume Analysis ({range.toUpperCase()})
          </h2>
          <p className="text-xs text-[#252525]/65 mb-4">
            Interactive comparison of coffee bar vs fine tea sales revenue
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E9DEC9" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#3B241C', fontSize: 12 }}
                />
                <YAxis
                  tick={{ fill: '#3B241C', fontSize: 12 }}
                  tickFormatter={(v) =>
                    `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
                  }
                />
                <Tooltip
                  formatter={(val: any) =>
                    `₹${Number(val).toLocaleString('en-IN')}`
                  }
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Total Revenue (₹)"
                  stroke="#6B1F32"
                  strokeWidth={3}
                />
                <Line
                  type="monotone"
                  dataKey="coffee"
                  name="Coffee Revenue (₹)"
                  stroke="#3B241C"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="tea"
                  name="Tea Revenue (₹)"
                  stroke="#39845A"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Method Breakdown */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#D9C3A5]/60 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#3B241C]">
              Payment-Method Analysis
            </h2>
            <p className="text-xs text-[#252525]/65">
              Settlement share across UPI, Card, and Cash
            </p>
          </div>

          <div className="h-52 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.paymentMethodBreakdown}
                  dataKey="amount"
                  nameKey="method"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={4}
                >
                  {metrics.paymentMethodBreakdown.map((_entry, idx) => (
                    <Cell
                      key={idx}
                      fill={CHART_COLORS[idx % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) =>
                    `₹${Number(val).toLocaleString('en-IN')}`
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#D9C3A5]/40 text-xs">
            {metrics.paymentMethodBreakdown.map((pm, idx) => (
              <div
                key={pm.method}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-sm inline-block"
                    style={{
                      backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                    }}
                  />
                  <span className="font-medium text-[#3B241C]">
                    {pm.method} ({pm.count} bills)
                  </span>
                </div>
                <span className="font-mono-num font-bold text-[#3B241C]">
                  {formatINR(pm.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category-Wise Sales Bar Chart */}
      <div className="bg-white p-6 rounded-2xl border border-[#D9C3A5]/60">
        <h2 className="font-display text-lg font-bold text-[#3B241C] mb-1">
          Category-Wise Sales Performance
        </h2>
        <p className="text-xs text-[#252525]/65 mb-4">
          Revenue breakdown across Hot Coffee, Cold Coffee, Tea, Green Tea,
          Bakery Items, Snacks, and Milkshakes
        </p>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics.categorySales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E9DEC9" />
              <XAxis
                dataKey="category"
                tick={{ fill: '#3B241C', fontSize: 12 }}
              />
              <YAxis
                tick={{ fill: '#3B241C', fontSize: 12 }}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                formatter={(val: any) =>
                  `₹${Number(val).toLocaleString('en-IN')}`
                }
              />
              <Bar
                dataKey="revenue"
                name="Category Revenue (₹)"
                fill="#3B241C"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Best-Selling vs Slow-Moving Products Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Best-Selling Products */}
        <div className="bg-white rounded-2xl border border-[#D9C3A5]/60 overflow-hidden">
          <div className="p-5 border-b border-[#D9C3A5]/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#39845A]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#3B241C]">
                  Best-Selling Products
                </h2>
                <p className="text-xs text-[#252525]/65">
                  Highest unit velocity and revenue generators
                </p>
              </div>
            </div>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8F3E9] text-[#3B241C] font-semibold border-b border-[#D9C3A5]/40">
                <th className="py-2.5 px-4">Product</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Units Sold</th>
                <th className="py-2.5 px-4 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9C3A5]/30">
              {metrics.bestSellingProducts.map((item) => (
                <tr key={item.productId} className="hover:bg-[#F8F3E9]/50">
                  <td className="py-2.5 px-4 font-semibold text-[#3B241C]">
                    {item.productName}{' '}
                    <span className="font-mono-num text-[#6B1F32] font-normal">
                      ({item.productId})
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[#252525]/75">
                    {item.category}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-num font-bold text-[#39845A]">
                    {item.unitsSold}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono-num font-bold text-[#3B241C]">
                    {formatINR(item.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Slow-Moving Products */}
        <div className="bg-white rounded-2xl border border-[#D9C3A5]/60 overflow-hidden">
          <div className="p-5 border-b border-[#D9C3A5]/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-[#D9534F]" />
              <div>
                <h2 className="font-display text-base font-bold text-[#3B241C]">
                  Slow-Moving Products
                </h2>
                <p className="text-xs text-[#252525]/65">
                  Low turnover items recommended for barista promotion
                </p>
              </div>
            </div>
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8F3E9] text-[#3B241C] font-semibold border-b border-[#D9C3A5]/40">
                <th className="py-2.5 px-4">Product</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Units Sold</th>
                <th className="py-2.5 px-4 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9C3A5]/30">
              {metrics.slowMovingProducts.map((item) => (
                <tr key={item.productId} className="hover:bg-[#F8F3E9]/50">
                  <td className="py-2.5 px-4 font-semibold text-[#3B241C]">
                    {item.productName}{' '}
                    <span className="font-mono-num text-[#6B1F32] font-normal">
                      ({item.productId})
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[#252525]/75">
                    {item.category}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-num font-bold text-[#D9534F]">
                    {item.unitsSold}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono-num font-bold text-[#3B241C]">
                    {formatINR(item.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

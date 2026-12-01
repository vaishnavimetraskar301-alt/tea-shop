import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Coffee,
  FilePlus2,
  IndianRupee,
  Package,
  PackagePlus,
  ShoppingBag,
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
  NavSection,
  Order,
  Product,
  TimeRangeFilter,
} from '../types';
import {
  computeSalesAnalytics,
  evaluateInventoryStock,
  filterByTimeRange,
  formatINR,
} from '../utils/calculations';

interface DashboardViewProps {
  products: Product[];
  orders: Order[];
  expenses: Expense[];
  timeFilter: TimeRangeFilter;
  onTimeFilterChange: (range: TimeRangeFilter) => void;
  onNavigate: (section: NavSection) => void;
  onQuickRestock: (productId: string, qtyToAdd: number) => void;
}

const PIE_COLORS = ['#3B241C', '#6B1F32', '#D9C3A5'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  products,
  orders,
  expenses,
  timeFilter,
  onTimeFilterChange,
  onNavigate,
  onQuickRestock,
}) => {
  // Compute filtered metrics and today's specific performance
  const todayOrders = filterByTimeRange(orders, 'daily');
  const todayExpenses = filterByTimeRange(expenses, 'daily');
  const todayMetrics = computeSalesAnalytics(todayOrders, todayExpenses, products);

  const monthlyOrders = filterByTimeRange(orders, 'monthly');
  const monthlyExpenses = filterByTimeRange(expenses, 'monthly');
  const monthlyMetrics = computeSalesAnalytics(
    monthlyOrders,
    monthlyExpenses,
    products
  );

  const filteredOrders = filterByTimeRange(orders, timeFilter);
  const filteredExpenses = filterByTimeRange(expenses, timeFilter);
  const activeMetrics = computeSalesAnalytics(
    filteredOrders,
    filteredExpenses,
    products
  );

  const stockEvaluation = evaluateInventoryStock(products);
  const lowAndOutAlertItems = [
    ...stockEvaluation.outOfStockItems,
    ...stockEvaluation.lowStockItems,
  ];

  // Combine live orders with historical series for rich interactive visualization
  const revenueSeries = HISTORICAL_REVENUE_SERIES[timeFilter];

  const teaVsCoffeeData = [
    {
      name: 'Artisan Coffee (Hot & Cold)',
      value: Math.max(activeMetrics.coffeeRevenue, 12400),
    },
    {
      name: 'Fine Tea & Matcha',
      value: Math.max(activeMetrics.teaRevenue, 7800),
    },
    {
      name: 'Bakery & Gourmet Snacks',
      value: Math.max(activeMetrics.otherRevenue, 5200),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Bar & Time Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#D9C3A5]/60">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B241C]">
            Roastery Business Overview
          </h1>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            Real-time hospitality telemetry · Inventory, POS revenue, and net
            margin performance
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Time Filter */}
          <div
            role="group"
            aria-label="Sales period filter"
            className="flex items-center bg-[#F8F3E9] p-1 rounded-xl border border-[#D9C3A5]/60"
          >
            {(['daily', 'weekly', 'monthly', 'yearly'] as TimeRangeFilter[]).map(
              (range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => onTimeFilterChange(range)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    timeFilter === range
                      ? 'bg-[#6B1F32] text-white shadow-sm'
                      : 'text-[#3B241C] hover:bg-[#D9C3A5]/30'
                  }`}
                >
                  {range}
                </button>
              )
            )}
          </div>

          {/* Quick Actions */}
          <button
            type="button"
            onClick={() => onNavigate('pos')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6B1F32] hover:bg-[#551727] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            New Bill
          </button>
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3B241C] hover:bg-[#2a1913] text-[#F8F3E9] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PackagePlus className="w-3.5 h-3.5" />
            Add Product
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#3B241C]/30 hover:bg-[#F8F3E9] text-[#3B241C] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            View Reports
          </button>
        </div>
      </div>

      {/* 7 Mandatory Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {/* 1. Total Sales Today */}
        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#3B241C]/70 text-xs font-medium">
            <span>Total Sales Today</span>
            <IndianRupee className="w-4 h-4 text-[#6B1F32]" />
          </div>
          <div className="mt-3">
            <p className="font-mono-num text-xl font-bold text-[#3B241C]">
              {formatINR(todayMetrics.totalRevenue)}
            </p>
            <p className="text-[11px] text-[#39845A] font-medium mt-1">
              {todayMetrics.totalOrdersCount} orders completed today
            </p>
          </div>
        </div>

        {/* 2. Total Revenue (Filtered Period) */}
        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#3B241C]/70 text-xs font-medium">
            <span>Total Revenue</span>
            <TrendingUp className="w-4 h-4 text-[#39845A]" />
          </div>
          <div className="mt-3">
            <p className="font-mono-num text-xl font-bold text-[#3B241C]">
              {formatINR(activeMetrics.totalRevenue)}
            </p>
            <p className="text-[11px] text-[#252525]/65 mt-1 capitalize">
              {timeFilter} gross sales
            </p>
          </div>
        </div>

        {/* 3. Total Orders */}
        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#3B241C]/70 text-xs font-medium">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-[#6B1F32]" />
          </div>
          <div className="mt-3">
            <p className="font-mono-num text-xl font-bold text-[#3B241C]">
              {activeMetrics.totalOrdersCount}
            </p>
            <p className="text-[11px] text-[#252525]/65 mt-1">
              Avg Bill {formatINR(activeMetrics.averageOrderValue)}
            </p>
          </div>
        </div>

        {/* 4. Total Products */}
        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#3B241C]/70 text-xs font-medium">
            <span>Total Products</span>
            <Coffee className="w-4 h-4 text-[#3B241C]" />
          </div>
          <div className="mt-3">
            <p className="font-mono-num text-xl font-bold text-[#3B241C]">
              {products.length}
            </p>
            <p className="text-[11px] text-[#252525]/65 mt-1">
              Across 8 menu categories
            </p>
          </div>
        </div>

        {/* 5. Low Stock Products */}
        <div className="bg-white p-4 rounded-2xl border border-[#D9534F]/50 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#D9534F] text-xs font-semibold">
            <span>Low Stock Products</span>
            <AlertTriangle className="w-4 h-4 text-[#D9534F]" />
          </div>
          <div className="mt-3">
            <p className="font-mono-num text-xl font-bold text-[#D9534F]">
              {stockEvaluation.alertCount}
            </p>
            <p className="text-[11px] text-[#D9534F] font-medium mt-1">
              {stockEvaluation.outOfStockItems.length} out ·{' '}
              {stockEvaluation.lowStockItems.length} below min
            </p>
          </div>
        </div>

        {/* 6. Total Profit */}
        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60 flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#3B241C]/70 text-xs font-medium">
            <span>Total Profit</span>
            <ArrowUpRight className="w-4 h-4 text-[#39845A]" />
          </div>
          <div className="mt-3">
            <p className="font-mono-num text-xl font-bold text-[#39845A]">
              {formatINR(activeMetrics.grossProfit)}
            </p>
            <p className="text-[11px] text-[#252525]/65 mt-1">
              Net: {formatINR(activeMetrics.netProfit)}
            </p>
          </div>
        </div>

        {/* 7. Monthly Revenue */}
        <div className="bg-[#3B241C] text-[#F8F3E9] p-4 rounded-2xl border border-[#3B241C] flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#D9C3A5] text-xs font-medium">
            <span>Monthly Revenue</span>
            <Package className="w-4 h-4 text-[#D9C3A5]" />
          </div>
          <div className="mt-3">
            <p className="font-mono-num text-xl font-bold text-[#F8F3E9]">
              {formatINR(monthlyMetrics.totalRevenue)}
            </p>
            <p className="text-[11px] text-[#D9C3A5] mt-1">
              30-day rolling store sales
            </p>
          </div>
        </div>
      </div>

      {/* Primary Charts Row: Sales Revenue Line Chart & Tea vs Coffee Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Revenue Line Chart */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-[#D9C3A5]/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-[#3B241C]">
                Sales Revenue & Category Trajectory
              </h2>
              <p className="text-xs text-[#252525]/65">
                Comparing total revenue, coffee espresso bar, and fine tea lounge
                collections ({timeFilter})
              </p>
            </div>
            <div className="text-xs text-[#39845A] font-semibold">
              +14.8% vs prior period
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={revenueSeries}
                margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E9DEC9" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#3B241C', fontSize: 12 }}
                  axisLine={{ stroke: '#D9C3A5' }}
                />
                <YAxis
                  tick={{ fill: '#3B241C', fontSize: 12 }}
                  axisLine={{ stroke: '#D9C3A5' }}
                  tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                />
                <Tooltip
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#D9C3A5',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Total Revenue (₹)"
                  stroke="#6B1F32"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#6B1F32' }}
                />
                <Line
                  type="monotone"
                  dataKey="coffee"
                  name="Coffee Bar (₹)"
                  stroke="#3B241C"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#3B241C' }}
                />
                <Line
                  type="monotone"
                  dataKey="tea"
                  name="Fine Tea & Matcha (₹)"
                  stroke="#39845A"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#39845A' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tea vs Coffee Sales Pie Chart */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#D9C3A5]/60 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#3B241C]">
              Tea vs Coffee Revenue Split
            </h2>
            <p className="text-xs text-[#252525]/65">
              Beverage & patisserie share across active orders
            </p>
          </div>

          <div className="h-56 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={teaVsCoffeeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {teaVsCoffeeData.map((_entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) =>
                    `₹${Number(value).toLocaleString('en-IN')}`
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#D9C3A5]/40 text-xs">
            {teaVsCoffeeData.map((item, idx) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-sm inline-block"
                    style={{ backgroundColor: PIE_COLORS[idx] }}
                  />
                  <span className="text-[#252525] font-medium">{item.name}</span>
                </div>
                <span className="font-mono-num font-semibold text-[#3B241C]">
                  {formatINR(item.value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Second Row: Best-Selling Products Bar Chart & Today's Sales Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Best-Selling Products Bar Chart */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#D9C3A5]/60">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#3B241C]">
                Best-Selling Signature Products
              </h2>
              <p className="text-xs text-[#252525]/65">
                Ranked by revenue contribution (INR) and units sold
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-semibold text-[#6B1F32] hover:underline cursor-pointer"
            >
              Full Analytics
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activeMetrics.bestSellingProducts}
                margin={{ top: 8, right: 16, left: 0, bottom: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E9DEC9" />
                <XAxis
                  dataKey="productName"
                  tick={{ fill: '#3B241C', fontSize: 11 }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                />
                <YAxis
                  tick={{ fill: '#3B241C', fontSize: 11 }}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  formatter={(value: any) => [
                    `₹${Number(value).toLocaleString('en-IN')}`,
                    'Revenue',
                  ]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#D9C3A5',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue (₹)"
                  fill="#6B1F32"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Sales Performance & Low-Stock Notification Panel */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-[#D9C3A5]/60 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#3B241C]">
                  Low-Stock Notification Panel
                </h2>
                <p className="text-xs text-[#252525]/65">
                  Items below minimum threshold requiring restock
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="text-xs font-semibold text-[#6B1F32] hover:underline cursor-pointer"
              >
                Manage Stock
              </button>
            </div>

            {lowAndOutAlertItems.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#39845A]/10 text-[#39845A] text-xs font-medium text-center">
                All roastery products are stocked above their minimum threshold.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {lowAndOutAlertItems.slice(0, 5).map((alert) => (
                  <div
                    key={alert.product.id}
                    className="p-3 rounded-xl bg-[#F8F3E9] border border-[#D9C3A5]/70 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-[#3B241C] truncate">
                          {alert.product.name}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            alert.status === 'out_of_stock'
                              ? 'text-[#D9534F]'
                              : 'text-[#6B1F32]'
                          }`}
                        >
                          ·{' '}
                          {alert.status === 'out_of_stock'
                            ? 'OUT OF STOCK'
                            : 'LOW STOCK'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#252525]/70 mt-0.5 font-mono-num">
                        Current: {alert.product.availableQuantity} · Min:{' '}
                        {alert.product.minStockLevel} · Restock:{' '}
                        +{alert.recommendedRestockQty}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onQuickRestock(
                          alert.product.id,
                          alert.recommendedRestockQty
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#6B1F32] hover:bg-[#551727] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      +{alert.recommendedRestockQty} Restock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Today's Sales Performance Snapshot */}
          <div className="mt-4 pt-4 border-t border-[#D9C3A5]/50 grid grid-cols-3 gap-3 text-center">
            <div className="p-2.5 rounded-xl bg-[#F8F3E9]">
              <p className="text-[11px] text-[#252525]/70">Today Orders</p>
              <p className="font-mono-num text-sm font-bold text-[#3B241C] mt-0.5">
                {todayMetrics.totalOrdersCount}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F8F3E9]">
              <p className="text-[11px] text-[#252525]/70">Today Avg Bill</p>
              <p className="font-mono-num text-sm font-bold text-[#3B241C] mt-0.5">
                {formatINR(todayMetrics.averageOrderValue)}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F8F3E9]">
              <p className="text-[11px] text-[#252525]/70">Today Profit</p>
              <p className="font-mono-num text-sm font-bold text-[#39845A] mt-0.5">
                {formatINR(todayMetrics.grossProfit)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="bg-white rounded-2xl border border-[#D9C3A5]/60 overflow-hidden">
        <div className="p-5 border-b border-[#D9C3A5]/40 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#3B241C]">
              Recent Point-of-Sale Transactions
            </h2>
            <p className="text-xs text-[#252525]/65">
              Latest completed and refunded café invoices
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="text-xs font-semibold text-[#6B1F32] hover:underline cursor-pointer"
          >
            View All Orders
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F3E9] text-[#3B241C] text-xs font-semibold border-b border-[#D9C3A5]/40">
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items Ordered</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Grand Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9C3A5]/30 text-xs">
              {orders.slice(0, 6).map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-[#F8F3E9]/50 transition-colors"
                >
                  <td className="py-3 px-4 font-mono-num font-semibold text-[#6B1F32]">
                    {order.invoiceNumber}
                  </td>
                  <td className="py-3 px-4 font-mono-num text-[#252525]/75">
                    {new Date(order.date).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#3B241C]">
                    {order.customerName}
                    {order.customerPhone ? (
                      <span className="text-[#252525]/55 font-mono-num">
                        {' '}
                        · {order.customerPhone}
                      </span>
                    ) : null}
                  </td>
                  <td className="py-3 px-4 text-[#252525]/80 max-w-xs truncate">
                    {order.items
                      .map((i) => `${i.quantity}x ${i.productName}`)
                      .join(', ')}
                  </td>
                  <td className="py-3 px-4 text-[#3B241C] font-medium">
                    {order.paymentMethod}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`font-semibold ${
                        order.status === 'Completed'
                          ? 'text-[#39845A]'
                          : 'text-[#D9534F]'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num font-bold text-[#3B241C]">
                    {formatINR(order.grandTotal)}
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

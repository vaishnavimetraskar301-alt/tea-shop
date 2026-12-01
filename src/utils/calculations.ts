import {
  CartItem,
  Expense,
  Order,
  Product,
  TimeRangeFilter,
} from '../types';

export interface BillingTotals {
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  taxableAmount: number;
  gstPercent: number;
  cgstAmount: number;
  sgstAmount: number;
  gstAmount: number;
  grandTotal: number;
}

/**
 * Pure calculation for POS billing cart totals including discount and GST.
 */
export function calculateCartTotals(
  items: CartItem[],
  discountPercent: number = 0,
  gstPercent: number = 5
): BillingTotals {
  const safeDiscount = Math.max(0, Math.min(100, Number(discountPercent) || 0));
  const safeGst = Math.max(0, Math.min(50, Number(gstPercent) || 0));

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.sellingPrice * item.quantity,
    0
  );

  const discountAmount = Number(((subtotal * safeDiscount) / 100).toFixed(2));
  const taxableAmount = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));
  const gstAmount = Number(((taxableAmount * safeGst) / 100).toFixed(2));
  const cgstAmount = Number((gstAmount / 2).toFixed(2));
  const sgstAmount = Number((gstAmount - cgstAmount).toFixed(2));
  const grandTotal = Math.round(taxableAmount + gstAmount);

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discountPercent: safeDiscount,
    discountAmount,
    taxableAmount,
    gstPercent: safeGst,
    cgstAmount,
    sgstAmount,
    gstAmount,
    grandTotal,
  };
}

export interface LowStockAlertItem {
  product: Product;
  status: 'out_of_stock' | 'low_stock' | 'healthy';
  deficitQuantity: number;
  recommendedRestockQty: number;
}

/**
 * Pure detection of low-stock and out-of-stock products with required restock quantities.
 */
export function evaluateInventoryStock(products: Product[]): {
  allEvaluated: LowStockAlertItem[];
  lowStockItems: LowStockAlertItem[];
  outOfStockItems: LowStockAlertItem[];
  alertCount: number;
} {
  const allEvaluated: LowStockAlertItem[] = products.map((product) => {
    const isOut = product.availableQuantity <= 0;
    const isLow =
      !isOut && product.availableQuantity <= product.minStockLevel;

    const status = isOut
      ? 'out_of_stock'
      : isLow
      ? 'low_stock'
      : 'healthy';

    const targetStock = Math.max(product.minStockLevel * 2, product.minStockLevel + 15);
    const deficitQuantity = Math.max(
      0,
      product.minStockLevel - product.availableQuantity
    );
    const recommendedRestockQty =
      status === 'healthy'
        ? 0
        : Math.max(deficitQuantity + 10, targetStock - product.availableQuantity);

    return {
      product,
      status,
      deficitQuantity,
      recommendedRestockQty,
    };
  });

  const outOfStockItems = allEvaluated.filter((i) => i.status === 'out_of_stock');
  const lowStockItems = allEvaluated.filter((i) => i.status === 'low_stock');

  return {
    allEvaluated,
    lowStockItems,
    outOfStockItems,
    alertCount: outOfStockItems.length + lowStockItems.length,
  };
}

/**
 * Deducts ordered item quantities from inventory immutably.
 */
export function applyOrderStockDeduction(
  products: Product[],
  cartItems: CartItem[]
): Product[] {
  const deductionMap = new Map<string, number>();
  for (const item of cartItems) {
    deductionMap.set(
      item.product.id,
      (deductionMap.get(item.product.id) || 0) + item.quantity
    );
  }

  return products.map((product) => {
    const deduct = deductionMap.get(product.id);
    if (!deduct) return product;
    return {
      ...product,
      availableQuantity: Math.max(0, product.availableQuantity - deduct),
    };
  });
}

/**
 * Filters orders and expenses by time range relative to a reference date.
 */
export function filterByTimeRange<T extends { date: string }>(
  records: T[],
  range: TimeRangeFilter,
  referenceDate: Date = new Date()
): T[] {
  const refMs = referenceDate.getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  return records.filter((rec) => {
    const recDate = new Date(rec.date);
    if (Number.isNaN(recDate.getTime())) return true;
    const diffDays = (refMs - recDate.getTime()) / dayMs;

    if (range === 'daily') {
      return (
        recDate.toISOString().slice(0, 10) ===
          referenceDate.toISOString().slice(0, 10) ||
        (diffDays >= -1 && diffDays <= 1)
      );
    }
    if (range === 'weekly') {
      return diffDays >= -1 && diffDays <= 7;
    }
    if (range === 'monthly') {
      return diffDays >= -1 && diffDays <= 31;
    }
    // yearly
    return diffDays >= -1 && diffDays <= 366;
  });
}

export interface AnalyticsMetrics {
  totalRevenue: number;
  totalOrdersCount: number;
  averageOrderValue: number;
  totalCOGS: number;
  grossProfit: number;
  totalExpenses: number;
  netProfit: number;
  teaRevenue: number;
  coffeeRevenue: number;
  otherRevenue: number;
  bestSellingProducts: {
    productId: string;
    productName: string;
    category: string;
    unitsSold: number;
    revenue: number;
  }[];
  slowMovingProducts: {
    productId: string;
    productName: string;
    category: string;
    unitsSold: number;
    revenue: number;
  }[];
  categorySales: {
    category: string;
    revenue: number;
    units: number;
  }[];
  paymentMethodBreakdown: {
    method: string;
    count: number;
    amount: number;
  }[];
}

/**
 * Computes financial, category, product performance, and Tea vs Coffee metrics from orders and expenses.
 */
export function computeSalesAnalytics(
  orders: Order[],
  expenses: Expense[],
  allProducts: Product[] = []
): AnalyticsMetrics {
  const completedOrders = orders.filter((o) => o.status === 'Completed');

  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.grandTotal, 0);
  const totalOrdersCount = completedOrders.length;
  const averageOrderValue =
    totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0;

  let totalCOGS = 0;
  let teaRevenue = 0;
  let coffeeRevenue = 0;
  let otherRevenue = 0;

  const productStatsMap = new Map<
    string,
    {
      productId: string;
      productName: string;
      category: string;
      unitsSold: number;
      revenue: number;
    }
  >();

  // Initialize from catalog so slow-moving items with 0 sales are accurately captured
  for (const prod of allProducts) {
    productStatsMap.set(prod.productId, {
      productId: prod.productId,
      productName: prod.name,
      category: prod.category,
      unitsSold: 0,
      revenue: 0,
    });
  }

  const categoryMap = new Map<string, { revenue: number; units: number }>();
  const paymentMap = new Map<string, { count: number; amount: number }>();

  for (const order of completedOrders) {
    const payStat = paymentMap.get(order.paymentMethod) || {
      count: 0,
      amount: 0,
    };
    payStat.count += 1;
    payStat.amount += order.grandTotal;
    paymentMap.set(order.paymentMethod, payStat);

    for (const item of order.items) {
      const itemCost = (item.purchasePrice || item.unitPrice * 0.42) * item.quantity;
      totalCOGS += itemCost;

      if (item.category === 'Hot Coffee' || item.category === 'Cold Coffee') {
        coffeeRevenue += item.amount;
      } else if (item.category === 'Tea' || item.category === 'Green Tea') {
        teaRevenue += item.amount;
      } else {
        otherRevenue += item.amount;
      }

      const existingProd = productStatsMap.get(item.productId) || {
        productId: item.productId,
        productName: item.productName,
        category: item.category,
        unitsSold: 0,
        revenue: 0,
      };
      existingProd.unitsSold += item.quantity;
      existingProd.revenue += item.amount;
      productStatsMap.set(item.productId, existingProd);

      const catStat = categoryMap.get(item.category) || { revenue: 0, units: 0 };
      catStat.revenue += item.amount;
      catStat.units += item.quantity;
      categoryMap.set(item.category, catStat);
    }
  }

  const grossProfit = Math.round(totalRevenue - totalCOGS);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = Math.round(grossProfit - totalExpenses);

  const allProductStats = Array.from(productStatsMap.values());
  const bestSellingProducts = [...allProductStats]
    .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
    .slice(0, 6);

  const slowMovingProducts = [...allProductStats]
    .sort((a, b) => a.unitsSold - b.unitsSold || a.revenue - b.revenue)
    .slice(0, 5);

  const categorySales = Array.from(categoryMap.entries())
    .map(([category, stat]) => ({
      category,
      revenue: Math.round(stat.revenue),
      units: stat.units,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const paymentMethodBreakdown = ['UPI', 'Card', 'Cash'].map((method) => {
    const stat = paymentMap.get(method) || { count: 0, amount: 0 };
    return {
      method,
      count: stat.count,
      amount: Math.round(stat.amount),
    };
  });

  return {
    totalRevenue: Math.round(totalRevenue),
    totalOrdersCount,
    averageOrderValue,
    totalCOGS: Math.round(totalCOGS),
    grossProfit,
    totalExpenses: Math.round(totalExpenses),
    netProfit,
    teaRevenue: Math.round(teaRevenue),
    coffeeRevenue: Math.round(coffeeRevenue),
    otherRevenue: Math.round(otherRevenue),
    bestSellingProducts,
    slowMovingProducts,
    categorySales,
    paymentMethodBreakdown,
  };
}

/**
 * Formats an integer or float amount into Indian Rupee currency string.
 */
export function formatINR(amount: number, symbol: string = '₹'): string {
  const num = Number(amount) || 0;
  return `${symbol}${num.toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
}

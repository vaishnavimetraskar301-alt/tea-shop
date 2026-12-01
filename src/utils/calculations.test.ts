import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  evaluateInventoryStock,
  applyOrderStockDeduction,
  computeSalesAnalytics,
} from './calculations';
import { Product, Order, Expense } from '../types';

const sampleProducts: Product[] = [
  {
    id: 'p1',
    productId: 'AR-101',
    name: 'Signature Cortado',
    category: 'Hot Coffee',
    purchasePrice: 70,
    sellingPrice: 220,
    availableQuantity: 25,
    minStockLevel: 10,
    supplierName: 'Coorg Estates',
    expiryDate: '2027-06-01',
    image: '',
  },
  {
    id: 'p2',
    productId: 'AR-102',
    name: 'Darjeeling First Flush Tea',
    category: 'Tea',
    purchasePrice: 55,
    sellingPrice: 180,
    availableQuantity: 4,
    minStockLevel: 12,
    supplierName: 'Himalayan Tea Co.',
    expiryDate: '2027-05-15',
    image: '',
  },
  {
    id: 'p3',
    productId: 'AR-103',
    name: 'Ceremonial Matcha Latte',
    category: 'Green Tea',
    purchasePrice: 95,
    sellingPrice: 260,
    availableQuantity: 0,
    minStockLevel: 8,
    supplierName: 'Kyoto Leaf Imports',
    expiryDate: '2027-04-10',
    image: '',
  },
];

test('calculateCartTotals computes subtotal, discount, GST, and grand total accurately', () => {
  const cart = [
    { product: sampleProducts[0], quantity: 2 }, // 440
    { product: sampleProducts[1], quantity: 1 }, // 180
  ];
  // Subtotal = 620, 10% discount = 62 -> Taxable = 558. 5% GST = 27.9 -> Grand Total = round(585.9) = 586
  const totals = calculateCartTotals(cart, 10, 5);
  assert.equal(totals.subtotal, 620);
  assert.equal(totals.discountAmount, 62);
  assert.equal(totals.taxableAmount, 558);
  assert.equal(totals.gstAmount, 27.9);
  assert.equal(totals.grandTotal, 586);
});

test('evaluateInventoryStock detects low-stock and out-of-stock items accurately', () => {
  const evaluation = evaluateInventoryStock(sampleProducts);
  assert.equal(evaluation.lowStockItems.length, 1);
  assert.equal(evaluation.lowStockItems[0].product.productId, 'AR-102');
  assert.equal(evaluation.outOfStockItems.length, 1);
  assert.equal(evaluation.outOfStockItems[0].product.productId, 'AR-103');
  assert.equal(evaluation.alertCount, 2);
});

test('applyOrderStockDeduction reduces product quantity after completed POS order', () => {
  const cart = [{ product: sampleProducts[0], quantity: 5 }];
  const updated = applyOrderStockDeduction(sampleProducts, cart);
  assert.equal(updated[0].availableQuantity, 20);
  assert.equal(updated[1].availableQuantity, 4);
});

test('computeSalesAnalytics calculates revenue, gross profit, net profit, and Tea vs Coffee split', () => {
  const orders: Order[] = [
    {
      id: 'o1',
      invoiceNumber: 'INV-2026-1001',
      date: new Date().toISOString(),
      customerName: 'Aarav Mehta',
      customerPhone: '9876543210',
      items: [
        {
          productId: 'AR-101',
          productName: 'Signature Cortado',
          category: 'Hot Coffee',
          quantity: 2,
          unitPrice: 220,
          purchasePrice: 70,
          amount: 440,
        },
        {
          productId: 'AR-102',
          productName: 'Darjeeling First Flush Tea',
          category: 'Tea',
          quantity: 1,
          unitPrice: 180,
          purchasePrice: 55,
          amount: 180,
        },
      ],
      subtotal: 620,
      discountPercent: 0,
      discountAmount: 0,
      gstPercent: 5,
      gstAmount: 31,
      grandTotal: 651,
      paymentMethod: 'UPI',
      status: 'Completed',
      cashierName: 'Ananya Sharma',
    },
  ];

  const expenses: Expense[] = [
    {
      id: 'e1',
      title: 'Organic Whole Milk Batch',
      category: 'Milk & Coffee Bean Purchases',
      amount: 150,
      date: '2026-12-01',
      paymentMode: 'UPI',
      notes: 'Daily morning delivery',
    },
  ];

  const analytics = computeSalesAnalytics(orders, expenses, sampleProducts);
  assert.equal(analytics.totalRevenue, 651);
  assert.equal(analytics.totalCOGS, 195); // (70*2) + 55
  assert.equal(analytics.grossProfit, 456); // 651 - 195
  assert.equal(analytics.totalExpenses, 150);
  assert.equal(analytics.netProfit, 306); // 456 - 150
  assert.equal(analytics.coffeeRevenue, 440);
  assert.equal(analytics.teaRevenue, 180);
});

export type ProductCategory =
  | 'Hot Coffee'
  | 'Cold Coffee'
  | 'Tea'
  | 'Green Tea'
  | 'Milkshakes'
  | 'Snacks'
  | 'Bakery Items'
  | 'Other Beverages';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Hot Coffee',
  'Cold Coffee',
  'Tea',
  'Green Tea',
  'Milkshakes',
  'Snacks',
  'Bakery Items',
  'Other Beverages',
];

export interface Product {
  id: string;
  productId: string; // e.g., "AR-101"
  name: string;
  category: ProductCategory;
  purchasePrice: number;
  sellingPrice: number;
  availableQuantity: number;
  minStockLevel: number;
  supplierName: string;
  expiryDate: string; // YYYY-MM-DD
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentMethod = 'Cash' | 'UPI' | 'Card';
export type OrderStatus = 'Completed' | 'Cancelled' | 'Refunded';

export interface OrderItem {
  productId: string;
  productName: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  purchasePrice: number;
  amount: number;
}

export interface Order {
  id: string;
  invoiceNumber: string;
  date: string; // ISO string
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  gstPercent: number;
  gstAmount: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  cashierName: string;
}

export interface PurchaseRecord {
  id: string;
  date: string;
  itemsDescription: string;
  amount: number;
  status: 'Paid' | 'Pending';
}

export interface Supplier {
  id: string;
  name: string;
  contactNumber: string;
  email: string;
  address: string;
  productsSupplied: string[];
  pendingPayments: number;
  purchaseHistory: PurchaseRecord[];
}

export type ExpenseCategory =
  | 'Raw Material Expenses'
  | 'Milk & Coffee Bean Purchases'
  | 'Tea Powder Purchases'
  | 'Staff Salaries'
  | 'Electricity Bills'
  | 'Rent'
  | 'Packaging Expenses'
  | 'Other Expenses';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Raw Material Expenses',
  'Milk & Coffee Bean Purchases',
  'Tea Powder Purchases',
  'Staff Salaries',
  'Electricity Bills',
  'Rent',
  'Packaging Expenses',
  'Other Expenses',
];

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  paymentMode: PaymentMethod | 'Bank Transfer';
  notes: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Staff';
  title: string;
  active: boolean;
  permissions: string[];
}

export interface ShopSettings {
  shopName: string;
  tagline: string;
  logoText: string;
  address: string;
  phone: string;
  email: string;
  gstNumber: string;
  gstPercent: number;
  cgstPercent: number;
  sgstPercent: number;
  currencySymbol: string;
  currencyCode: string;
  defaultMinStockLevel: number;
  enableAutoLowStockAlerts: boolean;
  receiptFooterMessage: string;
}

export interface AppNotification {
  id: string;
  type: 'low_stock' | 'out_of_stock' | 'order' | 'restock' | 'system';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  productId?: string;
}

export type TimeRangeFilter = 'daily' | 'weekly' | 'monthly' | 'yearly';

export type NavSection =
  | 'dashboard'
  | 'inventory'
  | 'products'
  | 'pos'
  | 'orders'
  | 'analytics'
  | 'reports'
  | 'suppliers'
  | 'expenses'
  | 'notifications'
  | 'settings';

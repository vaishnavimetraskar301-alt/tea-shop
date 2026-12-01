import React, { useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Coffee,
  CreditCard,
  Download,
  Minus,
  Phone,
  Plus,
  Printer,
  Search,
  ShoppingBag,
  Smartphone,
  Trash2,
  User,
} from 'lucide-react';
import {
  CartItem,
  Order,
  OrderItem,
  PRODUCT_CATEGORIES,
  PaymentMethod,
  Product,
  ShopSettings,
} from '../types';
import { calculateCartTotals, formatINR } from '../utils/calculations';
import { generateInvoicePDF } from '../utils/pdfInvoice';

interface POSBillingViewProps {
  products: Product[];
  ordersCount: number;
  settings: ShopSettings;
  cashierName: string;
  onCompleteOrder: (orderPayload: Partial<Order>) => Promise<Order>;
}

export const POSBillingView: React.FC<POSBillingViewProps> = ({
  products,
  ordersCount,
  settings,
  cashierName,
  onCompleteOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [cart, setCart] = useState<CartItem[]>([
    // Pre-populate 1 signature drink for quick demo or testing
    ...(products.length > 0 && products[0].availableQuantity > 0
      ? [{ product: products[0], quantity: 1 }]
      : []),
  ]);
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const totals = calculateCartTotals(
    cart,
    discountPercent,
    settings.gstPercent || 5
  );

  const nextInvoiceNumber = `INV-2026-${8411 + ordersCount}`;

  const addToCart = (product: Product) => {
    setErrorMessage('');
    if (product.availableQuantity <= 0) {
      setErrorMessage(
        `${product.name} is currently out of stock. Restock in Inventory first.`
      );
      return;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.availableQuantity) {
          setErrorMessage(
            `Only ${product.availableQuantity} units of ${product.name} available in stock.`
          );
          return prev;
        }
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setErrorMessage('');
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const nextQty = item.quantity + delta;
          if (nextQty > item.product.availableQuantity) {
            setErrorMessage(
              `Maximum available quantity (${item.product.availableQuantity}) reached for ${item.product.name}.`
            );
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
    setDiscountPercent(0);
    setCustomerName('');
    setCustomerPhone('');
    setErrorMessage('');
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (cart.length === 0) {
      setErrorMessage('Please add at least one beverage or snack to the cart.');
      return;
    }

    setSubmitting(true);
    try {
      const orderItems: OrderItem[] = cart.map((item) => ({
        productId: item.product.productId,
        productName: item.product.name,
        category: item.product.category,
        quantity: item.quantity,
        unitPrice: item.product.sellingPrice,
        purchasePrice: item.product.purchasePrice,
        amount: item.product.sellingPrice * item.quantity,
      }));

      const created = await onCompleteOrder({
        invoiceNumber: nextInvoiceNumber,
        customerName: customerName.trim() || 'Walk-in Guest',
        customerPhone: customerPhone.trim(),
        items: orderItems,
        subtotal: totals.subtotal,
        discountPercent: totals.discountPercent,
        discountAmount: totals.discountAmount,
        gstPercent: totals.gstPercent,
        gstAmount: totals.gstAmount,
        grandTotal: totals.grandTotal,
        paymentMethod,
        cashierName,
      });

      setCompletedOrder(created);
      clearCart();
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to process payment.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.productId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat =
      selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 Columns: Menu Catalog & Search */}
      <div className="lg:col-span-7 xl:col-span-8 space-y-4">
        <div className="bg-white p-5 rounded-2xl border border-[#D9C3A5]/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#3B241C]">
                Point of Sale (POS) Terminal
              </h1>
              <p className="text-xs text-[#252525]/70">
                Select handcrafted beverages & patisserie · Auto-updates live
                inventory on checkout
              </p>
            </div>
            <div className="text-xs font-mono-num font-semibold text-[#6B1F32]">
              Next Invoice: {nextInvoiceNumber}
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-[#3B241C]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search menu by beverage name or code (AR-101)..."
              aria-label="Search POS products"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D9C3A5] bg-[#F8F3E9]/40 text-xs text-[#252525] focus:outline-none focus:border-[#6B1F32]"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['All', ...PRODUCT_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#6B1F32] text-white'
                    : 'bg-[#F8F3E9] text-[#3B241C] hover:bg-[#D9C3A5]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const isOut = product.availableQuantity <= 0;
            const isLow =
              !isOut && product.availableQuantity <= product.minStockLevel;
            const inCartQty =
              cart.find((c) => c.product.id === product.id)?.quantity || 0;

            return (
              <div
                key={product.id}
                className={`bg-white rounded-2xl border transition-all overflow-hidden flex flex-col justify-between ${
                  inCartQty > 0
                    ? 'border-[#6B1F32] shadow-sm'
                    : 'border-[#D9C3A5]/60'
                } ${isOut ? 'opacity-60' : ''}`}
              >
                <div>
                  <div className="relative h-36 w-full bg-[#3B241C] overflow-hidden">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#D9C3A5]">
                        <Coffee className="w-8 h-8" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between text-white">
                      <span className="text-[11px] font-mono-num text-[#D9C3A5]">
                        {product.productId} · {product.category}
                      </span>
                      <span className="font-mono-num text-sm font-bold">
                        {formatINR(product.sellingPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5">
                    <h3 className="font-semibold text-sm text-[#3B241C] line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between text-[11px] mt-1 font-mono-num">
                      <span
                        className={
                          isOut
                            ? 'text-[#D9534F] font-bold'
                            : isLow
                            ? 'text-[#D9534F] font-semibold'
                            : 'text-[#39845A]'
                        }
                      >
                        {isOut
                          ? 'Out of Stock (0)'
                          : `${product.availableQuantity} in stock`}
                      </span>
                      {inCartQty > 0 && (
                        <span className="text-[#6B1F32] font-bold">
                          {inCartQty} in cart
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-3.5 pb-3.5">
                  <button
                    type="button"
                    disabled={isOut}
                    onClick={() => addToCart(product)}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isOut
                        ? 'bg-[#D9C3A5]/40 text-[#252525]/50 cursor-not-allowed'
                        : 'bg-[#3B241C] hover:bg-[#6B1F32] text-[#F8F3E9]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {isOut ? 'Unavailable' : 'Add to Bill'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right 5 Columns: Active Order Cart & Invoice Checkout */}
      <div className="lg:col-span-5 xl:col-span-4 bg-white rounded-2xl border border-[#D9C3A5]/60 p-5 sticky top-20">
        <div className="flex items-center justify-between pb-3.5 border-b border-[#D9C3A5]/50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#6B1F32]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#3B241C]">
                Current Order Bill
              </h2>
              <p className="text-[11px] text-[#252525]/65 font-mono-num">
                {nextInvoiceNumber} · Cashier: {cashierName}
              </p>
            </div>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-[#D9534F] hover:underline cursor-pointer"
            >
              Clear Cart
            </button>
          )}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-3 p-3 rounded-xl bg-[#D9534F]/10 border border-[#D9534F] text-[#D9534F] text-xs font-medium"
          >
            {errorMessage}
          </div>
        )}

        {/* Customer Details (Optional) */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="relative">
            <User className="w-3.5 h-3.5 text-[#3B241C]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Customer Name (Optional)"
              aria-label="Customer Name"
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#D9C3A5] bg-[#F8F3E9]/40 text-xs"
            />
          </div>
          <div className="relative">
            <Phone className="w-3.5 h-3.5 text-[#3B241C]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Phone Number (Optional)"
              aria-label="Customer Phone Number"
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#D9C3A5] bg-[#F8F3E9]/40 text-xs font-mono-num"
            />
          </div>
        </div>

        {/* Cart Line Items */}
        <div className="mt-4 space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {cart.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#252525]/60 bg-[#F8F3E9]/60 rounded-xl border border-dashed border-[#D9C3A5]">
              Your shopping cart is empty. Click &ldquo;Add to Bill&rdquo; on any
              beverage or bakery item.
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.product.id}
                className="p-3 rounded-xl bg-[#F8F3E9] border border-[#D9C3A5]/60 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-xs text-[#3B241C] truncate">
                    {item.product.name}
                  </p>
                  <p className="text-[11px] font-mono-num text-[#252525]/70">
                    {formatINR(item.product.sellingPrice)} × {item.quantity} ={' '}
                    <strong className="text-[#3B241C]">
                      {formatINR(item.product.sellingPrice * item.quantity)}
                    </strong>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.product.id, -1)}
                    aria-label={`Decrease quantity of ${item.product.name}`}
                    className="w-7 h-7 rounded-lg bg-white border border-[#D9C3A5] flex items-center justify-center text-[#3B241C] hover:bg-[#D9C3A5]/30 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono-num text-xs font-bold text-[#3B241C]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.product.id, 1)}
                    aria-label={`Increase quantity of ${item.product.name}`}
                    className="w-7 h-7 rounded-lg bg-white border border-[#D9C3A5] flex items-center justify-center text-[#3B241C] hover:bg-[#D9C3A5]/30 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.product.id)}
                    aria-label={`Remove ${item.product.name} from cart`}
                    className="w-7 h-7 rounded-lg text-[#D9534F] hover:bg-[#D9534F]/10 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Discount & GST Breakdown */}
        <div className="mt-4 pt-4 border-t border-[#D9C3A5]/50 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#252525]/75">Subtotal</span>
            <span className="font-mono-num font-semibold text-[#3B241C]">
              {formatINR(totals.subtotal)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="pos-discount-input"
              className="text-[#252525]/75 flex items-center gap-2"
            >
              <span>Discount (%)</span>
              <input
                id="pos-discount-input"
                type="number"
                min={0}
                max={50}
                value={discountPercent}
                onChange={(e) =>
                  setDiscountPercent(
                    Math.max(0, Math.min(50, Number(e.target.value) || 0))
                  )
                }
                className="w-16 px-2 py-1 rounded-lg border border-[#D9C3A5] bg-[#F8F3E9] text-xs font-mono-num text-center"
              />
            </label>
            <span className="font-mono-num text-[#39845A] font-medium">
              - {formatINR(totals.discountAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[#252525]/75">
              GST ({totals.gstPercent}% · CGST {totals.gstPercent / 2}% + SGST{' '}
              {totals.gstPercent / 2}%)
            </span>
            <span className="font-mono-num text-[#3B241C]">
              + ₹{totals.gstAmount.toFixed(2)}
            </span>
          </div>

          <div className="pt-2.5 border-t border-[#D9C3A5] flex items-center justify-between text-base font-bold text-[#3B241C]">
            <span>Final Payable Amount</span>
            <span className="font-mono-num text-xl text-[#6B1F32]">
              {formatINR(totals.grandTotal)}
            </span>
          </div>
        </div>

        {/* Payment Method Selection */}
        <div className="mt-4">
          <label className="block text-xs font-semibold text-[#3B241C] mb-2">
            Payment Method
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'UPI', label: 'UPI / QR', icon: Smartphone },
                { id: 'Card', label: 'Card', icon: CreditCard },
                { id: 'Cash', label: 'Cash', icon: Banknote },
              ] as const
            ).map((pm) => {
              const Icon = pm.icon;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    paymentMethod === pm.id
                      ? 'bg-[#3B241C] text-[#F8F3E9] border-[#3B241C]'
                      : 'bg-[#F8F3E9] text-[#3B241C] border-[#D9C3A5]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {pm.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Complete Payment Button */}
        <button
          type="button"
          disabled={cart.length === 0 || submitting}
          onClick={handleCheckout}
          className="mt-5 w-full py-3.5 px-4 rounded-xl bg-[#6B1F32] hover:bg-[#551727] text-white font-semibold text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-50"
        >
          {submitting
            ? 'Completing Transaction...'
            : `Complete Payment (${formatINR(totals.grandTotal)})`}
        </button>
      </div>

      {/* Receipt Preview & PDF Download Modal after Completed Sale */}
      {completedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="receipt-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-2xl border border-[#D9C3A5] max-w-md w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-[#D9C3A5]/60">
              <div className="flex items-center gap-2 text-[#39845A]">
                <CheckCircle2 className="w-6 h-6" />
                <div>
                  <h3
                    id="receipt-modal-title"
                    className="font-display text-lg font-bold text-[#3B241C]"
                  >
                    Payment Successful
                  </h3>
                  <p className="text-[11px] text-[#252525]/70">
                    Inventory quantities updated automatically
                  </p>
                </div>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#6B1F32]">
                {completedOrder.invoiceNumber}
              </span>
            </div>

            {/* Visual Formatted Thermal / Café Receipt */}
            <div className="my-4 p-4 rounded-xl bg-[#F8F3E9] border border-[#D9C3A5] text-xs space-y-3">
              <div className="text-center border-b border-dashed border-[#D9C3A5] pb-3">
                <div className="w-9 h-9 rounded-lg bg-[#6B1F32] text-white font-display font-bold flex items-center justify-center mx-auto mb-1.5">
                  {settings.logoText}
                </div>
                <p className="font-display font-bold text-sm text-[#3B241C]">
                  {settings.shopName}
                </p>
                <p className="text-[11px] text-[#252525]/70">
                  {settings.address}
                </p>
                <p className="text-[11px] font-mono-num text-[#252525]/70">
                  GSTIN: {settings.gstNumber} · Tel: {settings.phone}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1 text-[11px] font-mono-num border-b border-dashed border-[#D9C3A5] pb-2.5">
                <span>Invoice: {completedOrder.invoiceNumber}</span>
                <span className="text-right">
                  {new Date(completedOrder.date).toLocaleString('en-IN', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </span>
                <span>Customer: {completedOrder.customerName}</span>
                <span className="text-right">
                  Mode: {completedOrder.paymentMethod}
                </span>
              </div>

              <div className="space-y-1.5 border-b border-dashed border-[#D9C3A5] pb-2.5">
                {completedOrder.items.map((item, index) => (
                  <div
                    key={`${item.productId}-${index}`}
                    className="flex items-center justify-between font-mono-num"
                  >
                    <span className="truncate pr-2">
                      {item.quantity}x {item.productName}
                    </span>
                    <span className="font-semibold">
                      {formatINR(item.amount)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 font-mono-num text-[11px]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{completedOrder.subtotal.toFixed(2)}</span>
                </div>
                {completedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#39845A]">
                    <span>Discount ({completedOrder.discountPercent}%)</span>
                    <span>- ₹{completedOrder.discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>GST ({completedOrder.gstPercent}%)</span>
                  <span>+ ₹{completedOrder.gstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#6B1F32] pt-1.5 border-t border-[#D9C3A5]">
                  <span>GRAND TOTAL</span>
                  <span>{formatINR(completedOrder.grandTotal)}</span>
                </div>
              </div>

              <p className="text-center text-[11px] italic text-[#3B241C] pt-1">
                {settings.receiptFooterMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => generateInvoicePDF(completedOrder, settings)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3B241C] hover:bg-[#271712] text-[#F8F3E9] text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF Receipt
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#D9C3A5] hover:bg-[#F8F3E9] text-[#3B241C] text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={() => setCompletedOrder(null)}
                className="px-4 py-2.5 rounded-xl bg-[#6B1F32] text-white text-xs font-semibold cursor-pointer"
              >
                New Bill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

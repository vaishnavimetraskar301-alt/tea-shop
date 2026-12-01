import React, { useState } from 'react';
import {
  Download,
  Eye,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { Order, OrderStatus, ShopSettings } from '../types';
import { formatINR } from '../utils/calculations';
import { generateInvoicePDF } from '../utils/pdfInvoice';

interface OrdersHistoryViewProps {
  orders: Order[];
  settings: ShopSettings;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
}

export const OrdersHistoryView: React.FC<OrdersHistoryViewProps> = ({
  orders,
  settings,
  onUpdateOrderStatus,
}) => {
  const [searchInvoice, setSearchInvoice] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.invoiceNumber.toLowerCase().includes(searchInvoice.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchInvoice.toLowerCase()) ||
      order.customerPhone.includes(searchInvoice);

    const matchesDate =
      !dateFilter || order.date.slice(0, 10) === dateFilter;

    const matchesPayment =
      paymentFilter === 'All' || order.paymentMethod === paymentFilter;

    const matchesStatus =
      statusFilter === 'All' || order.status === statusFilter;

    return matchesSearch && matchesDate && matchesPayment && matchesStatus;
  });

  const completedCount = orders.filter((o) => o.status === 'Completed').length;
  const cancelledRefundedCount = orders.filter(
    (o) => o.status === 'Cancelled' || o.status === 'Refunded'
  ).length;

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#D9C3A5]/60">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B241C]">
            Order & Transaction History
          </h1>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            Search invoices, audit payment methods, download PDF tax receipts,
            and manage cancelled or refunded orders
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="px-3.5 py-2 rounded-xl bg-[#F8F3E9] border border-[#D9C3A5]">
            <span className="text-[#252525]/70">Completed: </span>
            <strong className="font-mono-num text-[#39845A]">
              {completedCount}
            </strong>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#F8F3E9] border border-[#D9C3A5]">
            <span className="text-[#252525]/70">Cancelled / Refunded: </span>
            <strong className="font-mono-num text-[#D9534F]">
              {cancelledRefundedCount}
            </strong>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#3B241C]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInvoice}
            onChange={(e) => setSearchInvoice(e.target.value)}
            placeholder="Search Invoice # (INV-2026) or Customer..."
            aria-label="Search orders by invoice number"
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-[#D9C3A5] bg-[#F8F3E9]/40 text-xs"
          />
        </div>

        <div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter orders by date"
            className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] bg-[#F8F3E9]/40 text-xs font-mono-num"
          />
        </div>

        <div>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            aria-label="Filter by payment method"
            className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] bg-white text-xs"
          >
            <option value="All">All Payment Methods</option>
            <option value="UPI">UPI</option>
            <option value="Card">Card</option>
            <option value="Cash">Cash</option>
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by order status"
            className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] bg-white text-xs"
          >
            <option value="All">All Order Statuses</option>
            <option value="Completed">Completed Orders</option>
            <option value="Refunded">Refunded Orders</option>
            <option value="Cancelled">Cancelled Orders</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-[#D9C3A5]/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8F3E9] text-[#3B241C] font-semibold border-b border-[#D9C3A5]/50">
                <th className="py-3.5 px-4">Invoice Number</th>
                <th className="py-3.5 px-3">Date & Time</th>
                <th className="py-3.5 px-3">Customer</th>
                <th className="py-3.5 px-3">Items</th>
                <th className="py-3.5 px-3">Payment</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3 text-right">Grand Total</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9C3A5]/30">
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-[#F8F3E9]/50 transition-colors"
                >
                  <td className="py-3 px-4 font-mono-num font-bold text-[#6B1F32]">
                    {order.invoiceNumber}
                  </td>
                  <td className="py-3 px-3 font-mono-num text-[#252525]/75">
                    {new Date(order.date).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-[#3B241C]">
                      {order.customerName}
                    </p>
                    {order.customerPhone && (
                      <p className="text-[11px] font-mono-num text-[#252525]/60">
                        {order.customerPhone}
                      </p>
                    )}
                  </td>
                  <td className="py-3 px-3 text-[#252525]/80 max-w-xs truncate">
                    {order.items
                      .map((i) => `${i.quantity}x ${i.productName}`)
                      .join(', ')}
                  </td>
                  <td className="py-3 px-3 font-medium text-[#3B241C]">
                    {order.paymentMethod}
                  </td>
                  <td className="py-3 px-3">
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
                  <td className="py-3 px-3 text-right font-mono-num font-bold text-[#3B241C]">
                    {formatINR(order.grandTotal)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        aria-label={`View details for ${order.invoiceNumber}`}
                        className="p-1.5 rounded-lg text-[#3B241C] hover:bg-[#F8F3E9] cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => generateInvoicePDF(order, settings)}
                        aria-label={`Download PDF receipt for ${order.invoiceNumber}`}
                        className="p-1.5 rounded-lg text-[#6B1F32] hover:bg-[#F8F3E9] cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      {order.status === 'Completed' && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOrderStatus(order.id, 'Refunded')
                            }
                            title="Mark order as Refunded & restore stock"
                            className="p-1.5 rounded-lg text-[#D9534F] hover:bg-[#D9534F]/10 cursor-pointer"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateOrderStatus(order.id, 'Cancelled')
                            }
                            title="Cancel order & restore stock"
                            className="p-1.5 rounded-lg text-[#D9534F] hover:bg-[#D9534F]/10 cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-2xl border border-[#D9C3A5] max-w-lg w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#D9C3A5]/60">
              <div>
                <h2
                  id="order-detail-title"
                  className="font-display text-xl font-bold text-[#3B241C]"
                >
                  Invoice {selectedOrder.invoiceNumber}
                </h2>
                <p className="text-xs text-[#252525]/70 font-mono-num">
                  {new Date(selectedOrder.date).toLocaleString('en-IN')} ·
                  Served by {selectedOrder.cashierName}
                </p>
              </div>
              <span
                className={`text-xs font-bold ${
                  selectedOrder.status === 'Completed'
                    ? 'text-[#39845A]'
                    : 'text-[#D9534F]'
                }`}
              >
                {selectedOrder.status}
              </span>
            </div>

            <div className="my-4 space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-[#F8F3E9] grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[#252525]/65">Customer:</span>{' '}
                  <strong className="text-[#3B241C]">
                    {selectedOrder.customerName}
                  </strong>
                </div>
                <div>
                  <span className="text-[#252525]/65">Phone:</span>{' '}
                  <strong className="font-mono-num text-[#3B241C]">
                    {selectedOrder.customerPhone || 'N/A'}
                  </strong>
                </div>
                <div>
                  <span className="text-[#252525]/65">Payment Mode:</span>{' '}
                  <strong className="text-[#3B241C]">
                    {selectedOrder.paymentMethod}
                  </strong>
                </div>
                <div>
                  <span className="text-[#252525]/65">GST Applied:</span>{' '}
                  <strong className="font-mono-num text-[#3B241C]">
                    {selectedOrder.gstPercent}%
                  </strong>
                </div>
              </div>

              <div className="border border-[#D9C3A5]/60 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F8F3E9] text-[#3B241C] font-semibold border-b border-[#D9C3A5]/50">
                      <th className="py-2 px-3">Item</th>
                      <th className="py-2 px-3 text-center">Qty</th>
                      <th className="py-2 px-3 text-right">Price</th>
                      <th className="py-2 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9C3A5]/30 font-mono-num">
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 font-sans font-medium text-[#3B241C]">
                          {item.productName}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {item.quantity}
                        </td>
                        <td className="py-2 px-3 text-right">
                          {formatINR(item.unitPrice)}
                        </td>
                        <td className="py-2 px-3 text-right font-semibold">
                          {formatINR(item.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 rounded-xl bg-[#F8F3E9] space-y-1 font-mono-num">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{selectedOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#39845A]">
                  <span>Discount ({selectedOrder.discountPercent}%)</span>
                  <span>- ₹{selectedOrder.discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST ({selectedOrder.gstPercent}%)</span>
                  <span>+ ₹{selectedOrder.gstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-[#6B1F32] pt-1.5 border-t border-[#D9C3A5]">
                  <span>GRAND TOTAL</span>
                  <span>{formatINR(selectedOrder.grandTotal)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => generateInvoicePDF(selectedOrder, settings)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6B1F32] text-white text-xs font-semibold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF Invoice
              </button>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl border border-[#D9C3A5] text-xs font-semibold text-[#3B241C] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

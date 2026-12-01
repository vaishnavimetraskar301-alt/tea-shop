import React, { useState } from 'react';
import {
  Building2,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react';
import { Supplier } from '../types';
import { formatINR } from '../utils/calculations';

interface SuppliersViewProps {
  suppliers: Supplier[];
  onAddSupplier: (supplier: Partial<Supplier>) => Promise<void>;
  onUpdateSupplier: (id: string, supplier: Partial<Supplier>) => Promise<void>;
  onDeleteSupplier: (id: string) => Promise<void>;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers,
  onAddSupplier,
  onUpdateSupplier,
  onDeleteSupplier,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  const [name, setName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [productsText, setProductsText] = useState('');
  const [pendingPayments, setPendingPayments] = useState('0');
  const [latestPurchaseDesc, setLatestPurchaseDesc] = useState('');
  const [latestPurchaseAmount, setLatestPurchaseAmount] = useState('');

  const totalPending = suppliers.reduce(
    (sum, s) => sum + (s.pendingPayments || 0),
    0
  );

  const openAdd = () => {
    setEditingSupplier(null);
    setName('');
    setContactNumber('+91 ');
    setEmail('');
    setAddress('');
    setProductsText('');
    setPendingPayments('0');
    setLatestPurchaseDesc('');
    setLatestPurchaseAmount('');
    setModalOpen(true);
  };

  const openEdit = (sup: Supplier) => {
    setEditingSupplier(sup);
    setName(sup.name);
    setContactNumber(sup.contactNumber);
    setEmail(sup.email);
    setAddress(sup.address);
    setProductsText(sup.productsSupplied.join(', '));
    setPendingPayments(String(sup.pendingPayments));
    setLatestPurchaseDesc('');
    setLatestPurchaseAmount('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const productsSupplied = productsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const existingHistory = editingSupplier
      ? [...editingSupplier.purchaseHistory]
      : [];

    if (latestPurchaseDesc.trim() && Number(latestPurchaseAmount) > 0) {
      existingHistory.unshift({
        id: `ph-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        itemsDescription: latestPurchaseDesc.trim(),
        amount: Number(latestPurchaseAmount),
        status: Number(pendingPayments) > 0 ? 'Pending' : 'Paid',
      });
    }

    const payload: Partial<Supplier> = {
      name: name.trim(),
      contactNumber: contactNumber.trim(),
      email: email.trim(),
      address: address.trim(),
      productsSupplied:
        productsSupplied.length > 0
          ? productsSupplied
          : ['Specialty Coffee & Tea Supplies'],
      pendingPayments: Math.max(0, Number(pendingPayments) || 0),
      purchaseHistory: existingHistory,
    };

    if (editingSupplier) {
      await onUpdateSupplier(editingSupplier.id, payload);
    } else {
      await onAddSupplier(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#D9C3A5]/60">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B241C]">
            Supplier & Estate Partner Directory
          </h1>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            Manage coffee estate roasters, Darjeeling tea gardens, dairy farms,
            purchase history, and pending payables
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-[#F8F3E9] border border-[#D9C3A5] text-xs">
            <span className="text-[#252525]/70">Total Pending Payables: </span>
            <strong className="font-mono-num text-[#D9534F]">
              {formatINR(totalPending)}
            </strong>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6B1F32] hover:bg-[#551727] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Supplier
          </button>
        </div>
      </div>

      {/* Suppliers Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {suppliers.map((sup) => (
          <div
            key={sup.id}
            className="bg-white rounded-2xl border border-[#D9C3A5]/60 p-5 flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#3B241C] text-[#F8F3E9] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-[#D9C3A5]" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#3B241C]">
                      {sup.name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#252525]/70 mt-0.5">
                      <span className="flex items-center gap-1 font-mono-num">
                        <Phone className="w-3 h-3 text-[#6B1F32]" />
                        {sup.contactNumber}
                      </span>
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3 text-[#6B1F32]" />
                        {sup.email}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(sup)}
                    aria-label={`Edit ${sup.name}`}
                    className="p-2 rounded-lg text-[#3B241C] hover:bg-[#F8F3E9] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSupplier(sup.id)}
                    aria-label={`Delete ${sup.name}`}
                    className="p-2 rounded-lg text-[#D9534F] hover:bg-[#D9534F]/10 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#252525]/75 mt-3 flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#3B241C] shrink-0 mt-0.5" />
                {sup.address}
              </p>

              {/* Products Supplied */}
              <div className="mt-3 pt-3 border-t border-[#D9C3A5]/40">
                <p className="text-[11px] font-semibold text-[#3B241C] mb-1">
                  Products Supplied:
                </p>
                <p className="text-xs text-[#252525]/80">
                  {sup.productsSupplied.join(' · ')}
                </p>
              </div>

              {/* Purchase History */}
              <div className="mt-3 pt-3 border-t border-[#D9C3A5]/40">
                <p className="text-[11px] font-semibold text-[#3B241C] mb-1.5">
                  Recent Purchase History:
                </p>
                {sup.purchaseHistory.length === 0 ? (
                  <p className="text-xs text-[#252525]/55">
                    No purchase batches logged yet.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {sup.purchaseHistory.map((ph) => (
                      <div
                        key={ph.id}
                        className="flex items-center justify-between text-xs bg-[#F8F3E9] px-3 py-1.5 rounded-lg"
                      >
                        <div className="truncate pr-2">
                          <span className="font-mono-num text-[#252525]/65">
                            {ph.date}
                          </span>{' '}
                          ·{' '}
                          <span className="font-medium text-[#3B241C]">
                            {ph.itemsDescription}
                          </span>
                        </div>
                        <div className="font-mono-num shrink-0">
                          <span className="font-bold text-[#3B241C]">
                            {formatINR(ph.amount)}
                          </span>{' '}
                          <span
                            className={`text-[11px] font-semibold ${
                              ph.status === 'Paid'
                                ? 'text-[#39845A]'
                                : 'text-[#D9534F]'
                            }`}
                          >
                            ({ph.status})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Pending Payment Footer */}
            <div className="pt-3 border-t border-[#D9C3A5]/50 flex items-center justify-between text-xs">
              <div>
                <span className="text-[#252525]/70">Pending Balance: </span>
                <strong
                  className={`font-mono-num text-sm ${
                    sup.pendingPayments > 0
                      ? 'text-[#D9534F]'
                      : 'text-[#39845A]'
                  }`}
                >
                  {sup.pendingPayments > 0
                    ? formatINR(sup.pendingPayments)
                    : 'Settled (₹0)'}
                </strong>
              </div>
              {sup.pendingPayments > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSupplier(sup.id, {
                      pendingPayments: 0,
                      purchaseHistory: sup.purchaseHistory.map((p) => ({
                        ...p,
                        status: 'Paid',
                      })),
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#39845A] hover:bg-[#2d6a47] text-white font-semibold cursor-pointer"
                >
                  Mark Balance Paid
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Supplier Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="supplier-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-2xl border border-[#D9C3A5] max-w-lg w-full p-6 shadow-xl my-8">
            <h2
              id="supplier-modal-title"
              className="font-display text-xl font-bold text-[#3B241C]"
            >
              {editingSupplier
                ? 'Edit Supplier Information'
                : 'Add New Estate / Wholesale Supplier'}
            </h2>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="sup-name-input"
                  className="block text-xs font-semibold text-[#3B241C] mb-1"
                >
                  Supplier Name
                </label>
                <input
                  id="sup-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nilgiri Organic Tea Estates"
                  className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sup-phone-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Contact Number
                  </label>
                  <input
                    id="sup-phone-input"
                    type="text"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sup-email-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Email Address
                  </label>
                  <input
                    id="sup-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="sup-address-input"
                  className="block text-xs font-semibold text-[#3B241C] mb-1"
                >
                  Address
                </label>
                <input
                  id="sup-address-input"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="sup-products-input"
                  className="block text-xs font-semibold text-[#3B241C] mb-1"
                >
                  Products Supplied (Comma separated)
                </label>
                <input
                  id="sup-products-input"
                  type="text"
                  value={productsText}
                  onChange={(e) => setProductsText(e.target.value)}
                  placeholder="Arabica Beans, Matcha Tins, Barista Milk"
                  className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="sup-pending-input"
                  className="block text-xs font-semibold text-[#3B241C] mb-1"
                >
                  Pending Payments (₹)
                </label>
                <input
                  id="sup-pending-input"
                  type="number"
                  min={0}
                  value={pendingPayments}
                  onChange={(e) => setPendingPayments(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                />
              </div>

              <div className="pt-2 border-t border-[#D9C3A5]/40">
                <p className="text-xs font-semibold text-[#3B241C] mb-2">
                  Log New Purchase Batch (Optional)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={latestPurchaseDesc}
                    onChange={(e) => setLatestPurchaseDesc(e.target.value)}
                    placeholder="Batch description (e.g. 25kg Arabica)"
                    aria-label="Purchase batch description"
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={latestPurchaseAmount}
                    onChange={(e) => setLatestPurchaseAmount(e.target.value)}
                    placeholder="Amount (₹)"
                    aria-label="Purchase batch amount"
                    className="px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#D9C3A5]/40">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#3B241C] hover:bg-[#F8F3E9]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#6B1F32] hover:bg-[#551727] text-white cursor-pointer"
                >
                  {editingSupplier ? 'Update Supplier' : 'Save Supplier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

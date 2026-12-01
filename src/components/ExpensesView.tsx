import React, { useState } from 'react';
import { Plus, Trash2, Wallet } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
  Order,
  Product,
} from '../types';
import { computeSalesAnalytics, formatINR } from '../utils/calculations';

interface ExpensesViewProps {
  expenses: Expense[];
  orders: Order[];
  products: Product[];
  onAddExpense: (expense: Partial<Expense>) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  expenses,
  orders,
  products,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>(
    'Milk & Coffee Bean Purchases'
  );
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMode, setPaymentMode] = useState<
    'UPI' | 'Card' | 'Cash' | 'Bank Transfer'
  >('UPI');
  const [notes, setNotes] = useState('');

  const metrics = computeSalesAnalytics(orders, expenses, products);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount || Number(amount) <= 0) return;

    await onAddExpense({
      title: title.trim(),
      category,
      amount: Number(amount),
      date,
      paymentMode,
      notes: notes.trim(),
    });

    setTitle('');
    setAmount('');
    setNotes('');
  };

  const filteredExpenses = expenses.filter(
    (exp) => selectedCategory === 'All' || exp.category === selectedCategory
  );

  // Category totals breakdown
  const categoryBreakdown = EXPENSE_CATEGORIES.map((cat) => {
    const sum = expenses
      .filter((e) => e.category === cat)
      .reduce((acc, e) => acc + e.amount, 0);
    return { category: cat, amount: sum };
  });

  return (
    <div className="space-y-6">
      {/* Top Header & Financial Impact Summary */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9C3A5]/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B241C]">
            Expense Ledger & Profit Calculations
          </h1>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            Track raw material purchases, milk & coffee beans, tea powder, staff
            salaries, rent, utilities, and packaging
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-[#F8F3E9] border border-[#D9C3A5]">
            <p className="text-[11px] text-[#252525]/70">Gross Profit</p>
            <p className="font-mono-num text-base font-bold text-[#3B241C]">
              {formatINR(metrics.grossProfit)}
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#D9534F]/10 border border-[#D9534F]/40">
            <p className="text-[11px] text-[#D9534F] font-semibold">
              Total Expenses
            </p>
            <p className="font-mono-num text-base font-bold text-[#D9534F]">
              {formatINR(metrics.totalExpenses)}
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#3B241C] text-[#F8F3E9]">
            <p className="text-[11px] text-[#D9C3A5]">Net Profit</p>
            <p className="font-mono-num text-base font-bold text-[#39845A]">
              {formatINR(metrics.netProfit)}
            </p>
          </div>
        </div>
      </div>

      {/* 8 Tracked Expense Category Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        {categoryBreakdown.map((item) => (
          <button
            key={item.category}
            type="button"
            onClick={() =>
              setSelectedCategory(
                selectedCategory === item.category ? 'All' : item.category
              )
            }
            className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
              selectedCategory === item.category
                ? 'bg-[#6B1F32] text-white border-[#6B1F32]'
                : 'bg-white text-[#3B241C] border-[#D9C3A5]/60 hover:bg-[#F8F3E9]'
            }`}
          >
            <p className="text-[11px] font-medium line-clamp-2 h-8">
              {item.category}
            </p>
            <p className="font-mono-num text-sm font-bold mt-1.5">
              {formatINR(item.amount)}
            </p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 4 Columns: Record New Expense Form */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-[#D9C3A5]/60">
          <div className="flex items-center gap-2 mb-4">
            <Wallet className="w-5 h-5 text-[#6B1F32]" />
            <h2 className="font-display text-lg font-bold text-[#3B241C]">
              Log New Shop Expense
            </h2>
          </div>

          <form onSubmit={handleAdd} className="space-y-3.5">
            <div>
              <label
                htmlFor="exp-title-input"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Expense Description
              </label>
              <input
                id="exp-title-input"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. 50L A2 Farm Milk & Espresso Roast"
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
              />
            </div>

            <div>
              <label
                htmlFor="exp-category-select"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Expense Category
              </label>
              <select
                id="exp-category-select"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ExpenseCategory)
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs bg-white"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="exp-amount-input"
                  className="block text-xs font-semibold text-[#3B241C] mb-1"
                >
                  Amount (₹)
                </label>
                <input
                  id="exp-amount-input"
                  type="number"
                  min={1}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="1200"
                  className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                />
              </div>
              <div>
                <label
                  htmlFor="exp-date-input"
                  className="block text-xs font-semibold text-[#3B241C] mb-1"
                >
                  Date
                </label>
                <input
                  id="exp-date-input"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="exp-mode-select"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Payment Mode
              </label>
              <select
                id="exp-mode-select"
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs bg-white"
              >
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Card">Corporate Card</option>
                <option value="Cash">Petty Cash</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="exp-notes-input"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Reference / Notes
              </label>
              <input
                id="exp-notes-input"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Vendor bill # or voucher note"
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#6B1F32] hover:bg-[#551727] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Record Expense Entry
            </button>
          </form>
        </div>

        {/* Right 8 Columns: Expenses Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-[#D9C3A5]/60 overflow-hidden">
          <div className="p-5 border-b border-[#D9C3A5]/40 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#3B241C]">
                Recorded Operating & Material Expenses
              </h2>
              <p className="text-xs text-[#252525]/65">
                {selectedCategory === 'All'
                  ? 'Showing all expense categories'
                  : `Filtered by: ${selectedCategory}`}
              </p>
            </div>
            {selectedCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="text-xs font-semibold text-[#6B1F32] hover:underline cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8F3E9] text-[#3B241C] font-semibold border-b border-[#D9C3A5]/40">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Mode</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D9C3A5]/30">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-[#F8F3E9]/50">
                    <td className="py-3 px-4 font-mono-num text-[#252525]/75">
                      {exp.date}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#3B241C]">
                        {exp.title}
                      </p>
                      {exp.notes && (
                        <p className="text-[11px] text-[#252525]/60">
                          {exp.notes}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3 text-[#252525]/80">
                      {exp.category}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#3B241C]">
                      {exp.paymentMode}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num font-bold text-[#D9534F]">
                      {formatINR(exp.amount)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteExpense(exp.id)}
                        aria-label={`Delete expense ${exp.title}`}
                        className="p-1.5 rounded-lg text-[#D9534F] hover:bg-[#D9534F]/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

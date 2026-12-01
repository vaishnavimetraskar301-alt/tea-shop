import React, { useState } from 'react';
import {
  AlertTriangle,
  Coffee,
  Edit3,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  IMG_BAKERY,
  IMG_COLD_COFFEE,
  IMG_HOT_COFFEE,
  IMG_TEA,
} from '../initialData';
import {
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  Supplier,
} from '../types';
import { evaluateInventoryStock, formatINR } from '../utils/calculations';

interface InventoryViewProps {
  products: Product[];
  suppliers: Supplier[];
  mode: 'inventory' | 'products';
  onAddProduct: (product: Partial<Product>) => Promise<void>;
  onUpdateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onUpdateStock: (id: string, qtyToAdd: number, exactQty?: number) => Promise<void>;
}

function getDefaultImageForCategory(cat: ProductCategory): string {
  if (cat === 'Hot Coffee') return IMG_HOT_COFFEE;
  if (cat === 'Cold Coffee' || cat === 'Milkshakes') return IMG_COLD_COFFEE;
  if (cat === 'Bakery Items' || cat === 'Snacks') return IMG_BAKERY;
  return IMG_TEA;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  products,
  suppliers,
  mode,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateStock,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [customRestockAmounts, setCustomRestockAmounts] = useState<
    Record<string, number>
  >({});

  // Form State
  const [formName, setFormName] = useState('');
  const [formProductId, setFormProductId] = useState('');
  const [formCategory, setFormCategory] =
    useState<ProductCategory>('Hot Coffee');
  const [formPurchasePrice, setFormPurchasePrice] = useState('75');
  const [formSellingPrice, setFormSellingPrice] = useState('240');
  const [formQuantity, setFormQuantity] = useState('35');
  const [formMinStock, setFormMinStock] = useState('15');
  const [formSupplier, setFormSupplier] = useState(
    suppliers[0]?.name || 'Chikmagalur Estate Roasters'
  );
  const [formExpiryDate, setFormExpiryDate] = useState('2027-06-30');
  const [formImage, setFormImage] = useState(IMG_HOT_COFFEE);
  const [formError, setFormError] = useState('');

  const stockEvaluation = evaluateInventoryStock(products);

  const openAddModal = () => {
    setEditingProduct(null);
    const nextCode = `AR-${101 + products.length}`;
    setFormName('');
    setFormProductId(nextCode);
    setFormCategory('Hot Coffee');
    setFormPurchasePrice('75');
    setFormSellingPrice('240');
    setFormQuantity('30');
    setFormMinStock('15');
    setFormSupplier(suppliers[0]?.name || 'Chikmagalur Estate Roasters');
    setFormExpiryDate('2027-06-30');
    setFormImage(IMG_HOT_COFFEE);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.name);
    setFormProductId(product.productId);
    setFormCategory(product.category);
    setFormPurchasePrice(String(product.purchasePrice));
    setFormSellingPrice(String(product.sellingPrice));
    setFormQuantity(String(product.availableQuantity));
    setFormMinStock(String(product.minStockLevel));
    setFormSupplier(product.supplierName);
    setFormExpiryDate(product.expiryDate);
    setFormImage(product.image || getDefaultImageForCategory(product.category));
    setFormError('');
    setModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim()) {
      setFormError('Product name is required.');
      return;
    }
    const purchase = Number(formPurchasePrice);
    const selling = Number(formSellingPrice);
    if (Number.isNaN(selling) || selling <= 0) {
      setFormError('Selling price must be greater than 0.');
      return;
    }

    const payload: Partial<Product> = {
      name: formName.trim(),
      productId: formProductId.trim() || `AR-${101 + products.length}`,
      category: formCategory,
      purchasePrice: Math.max(0, purchase || 0),
      sellingPrice: selling,
      availableQuantity: Math.max(0, Number(formQuantity) || 0),
      minStockLevel: Math.max(1, Number(formMinStock) || 10),
      supplierName: formSupplier,
      expiryDate: formExpiryDate,
      image: formImage || getDefaultImageForCategory(formCategory),
    };

    if (editingProduct) {
      await onUpdateProduct(editingProduct.id, payload);
    } else {
      await onAddProduct(payload);
    }
    setModalOpen(false);
  };

  const filteredProducts = products.filter((p) => {
    const matchesQuery =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.productId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.supplierName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'All' || p.category === selectedCategory;

    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'out' && p.availableQuantity <= 0) ||
      (stockFilter === 'low' &&
        p.availableQuantity > 0 &&
        p.availableQuantity <= p.minStockLevel);

    return matchesQuery && matchesCategory && matchesStock;
  });

  return (
    <div className="space-y-6">
      {/* Header & Add Product CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#D9C3A5]/60">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B241C]">
            {mode === 'inventory'
              ? 'Inventory & Low-Stock Intelligence'
              : 'Product Catalog & Pricing Management'}
          </h1>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            Track real-time quantities, minimum stock thresholds, supplier
            batches, and expiry dates
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6B1F32] hover:bg-[#551727] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      {/* Intelligent Low-Stock Monitoring Alert Center */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#252525]/70 font-medium">
              Healthy Stock Products
            </p>
            <p className="font-mono-num text-2xl font-bold text-[#39845A] mt-1">
              {products.length - stockEvaluation.alertCount}
            </p>
            <p className="text-[11px] text-[#252525]/60 mt-0.5">
              Above minimum threshold level
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#39845A]/10 text-[#39845A] flex items-center justify-center">
            <PackageCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#D9534F]/50 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#D9534F] font-semibold">
              Low-Stock Warning Items
            </p>
            <p className="font-mono-num text-2xl font-bold text-[#D9534F] mt-1">
              {stockEvaluation.lowStockItems.length}
            </p>
            <p className="text-[11px] text-[#252525]/65 mt-0.5">
              Below minimum stock level
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#D9534F]/10 text-[#D9534F] flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#6B1F32] text-white p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs text-[#D9C3A5] font-semibold">
              Out-of-Stock Critical Items
            </p>
            <p className="font-mono-num text-2xl font-bold text-white mt-1">
              {stockEvaluation.outOfStockItems.length}
            </p>
            <p className="text-[11px] text-[#F8F3E9]/80 mt-0.5">
              Requires immediate replenishment
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/15 text-white flex items-center justify-center">
            <RefreshCw className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Direct Restocking Action Panel for Low / Out-of-Stock Products */}
      {stockEvaluation.alertCount > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-[#D9534F]/60">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#3B241C] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#D9534F]" />
                Automated Restocking Recommendations (
                {stockEvaluation.alertCount} Products)
              </h2>
              <p className="text-xs text-[#252525]/70">
                Click One-Click Restock or enter a custom delivery batch quantity
                to update stock directly
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {[
              ...stockEvaluation.outOfStockItems,
              ...stockEvaluation.lowStockItems,
            ].map((item) => {
              const customQty =
                customRestockAmounts[item.product.id] ??
                item.recommendedRestockQty;

              return (
                <div
                  key={item.product.id}
                  className="p-3.5 rounded-xl bg-[#F8F3E9] border border-[#D9C3A5] flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs text-[#3B241C]">
                        {item.product.name}
                      </span>
                      <span className="text-[11px] font-bold text-[#D9534F]">
                        {item.status === 'out_of_stock'
                          ? 'OUT OF STOCK'
                          : 'LOW STOCK'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#252525]/70 mt-1 font-mono-num">
                      ID: {item.product.productId} · Supplier:{' '}
                      {item.product.supplierName}
                    </p>
                    <p className="text-xs font-mono-num text-[#3B241C] mt-1">
                      Current:{' '}
                      <strong className="text-[#D9534F]">
                        {item.product.availableQuantity}
                      </strong>{' '}
                      · Min Required: <strong>{item.product.minStockLevel}</strong>{' '}
                      · Recommended: <strong>+{item.recommendedRestockQty}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      aria-label={`Restock quantity for ${item.product.name}`}
                      value={customQty}
                      onChange={(e) =>
                        setCustomRestockAmounts({
                          ...customRestockAmounts,
                          [item.product.id]: Math.max(
                            1,
                            Number(e.target.value) || 1
                          ),
                        })
                      }
                      className="w-20 px-2.5 py-1.5 rounded-lg border border-[#D9C3A5] bg-white text-xs font-mono-num"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateStock(item.product.id, customQty)}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-[#39845A] hover:bg-[#2d6a47] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Restock +{customQty} Units
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search & Category Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-[#D9C3A5]/60 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#3B241C]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name, code (AR-101), or supplier..."
              aria-label="Search inventory products"
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#D9C3A5] bg-[#F8F3E9]/40 text-xs text-[#252525] focus:outline-none focus:border-[#6B1F32]"
            />
          </div>

          <div className="flex items-center gap-2">
            {(['all', 'low', 'out'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStockFilter(st)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  stockFilter === st
                    ? 'bg-[#3B241C] text-[#F8F3E9]'
                    : 'bg-[#F8F3E9] text-[#3B241C] hover:bg-[#D9C3A5]/40'
                }`}
              >
                {st === 'all'
                  ? 'All Stock Levels'
                  : st === 'low'
                  ? 'Low Stock Only'
                  : 'Out of Stock'}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Buttons */}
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

      {/* Product Inventory Table */}
      <div className="bg-white rounded-2xl border border-[#D9C3A5]/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8F3E9] text-[#3B241C] text-xs font-semibold border-b border-[#D9C3A5]/50">
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-3">ID</th>
                <th className="py-3.5 px-3">Category</th>
                <th className="py-3.5 px-3 text-right">Purchase</th>
                <th className="py-3.5 px-3 text-right">Selling</th>
                <th className="py-3.5 px-3 text-right">Available Qty</th>
                <th className="py-3.5 px-3 text-right">Min Level</th>
                <th className="py-3.5 px-3">Supplier</th>
                <th className="py-3.5 px-3">Expiry</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D9C3A5]/30 text-xs">
              {filteredProducts.map((product) => {
                const isOut = product.availableQuantity <= 0;
                const isLow =
                  !isOut && product.availableQuantity <= product.minStockLevel;

                return (
                  <tr
                    key={product.id}
                    className="hover:bg-[#F8F3E9]/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#3B241C] shrink-0 flex items-center justify-center">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Coffee className="w-4 h-4 text-[#D9C3A5]" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-[#3B241C]">
                            {product.name}
                          </p>
                          {(isOut || isLow) && (
                            <p className="text-[11px] font-bold text-[#D9534F]">
                              {isOut
                                ? 'Out of Stock — Restock Needed'
                                : 'Low Stock Warning'}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono-num text-[#6B1F32] font-semibold">
                      {product.productId}
                    </td>
                    <td className="py-3 px-3 text-[#252525]/80">
                      {product.category}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-[#252525]/75">
                      {formatINR(product.purchasePrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num font-bold text-[#3B241C]">
                      {formatINR(product.sellingPrice)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num">
                      <span
                        className={`font-bold ${
                          isOut || isLow ? 'text-[#D9534F]' : 'text-[#39845A]'
                        }`}
                      >
                        {product.availableQuantity}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono-num text-[#252525]/70">
                      {product.minStockLevel}
                    </td>
                    <td className="py-3 px-3 text-[#252525]/80">
                      {product.supplierName}
                    </td>
                    <td className="py-3 px-3 font-mono-num text-[#252525]/75">
                      {product.expiryDate}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateStock(product.id, 10)}
                          title="Quick add 10 units"
                          className="px-2 py-1 rounded-md bg-[#F8F3E9] hover:bg-[#D9C3A5]/50 text-[#3B241C] font-mono-num font-semibold text-[11px] cursor-pointer"
                        >
                          +10
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.name}`}
                          className="p-1.5 rounded-lg text-[#3B241C] hover:bg-[#F8F3E9] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProduct(product.id)}
                          aria-label={`Delete ${product.name}`}
                          className="p-1.5 rounded-lg text-[#D9534F] hover:bg-[#D9534F]/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
        >
          <div className="bg-white rounded-2xl border border-[#D9C3A5] max-w-xl w-full p-6 shadow-xl my-8">
            <h2
              id="product-modal-title"
              className="font-display text-xl font-bold text-[#3B241C]"
            >
              {editingProduct ? 'Edit Product Details' : 'Add New Menu Product'}
            </h2>
            <p className="text-xs text-[#252525]/70 mt-1">
              Enter inventory specifications, pricing, minimum stock threshold,
              and supplier details.
            </p>

            {formError && (
              <div className="mt-3 p-3 rounded-xl bg-[#D9534F]/10 border border-[#D9534F] text-[#D9534F] text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="prod-name-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Product Name
                  </label>
                  <input
                    id="prod-name-input"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Caramel Macchiato Reserve"
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-id-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Product ID
                  </label>
                  <input
                    id="prod-id-input"
                    type="text"
                    required
                    value={formProductId}
                    onChange={(e) => setFormProductId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="prod-category-select"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="prod-category-select"
                    value={formCategory}
                    onChange={(e) => {
                      const cat = e.target.value as ProductCategory;
                      setFormCategory(cat);
                      setFormImage(getDefaultImageForCategory(cat));
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs bg-white"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="prod-supplier-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Supplier Name
                  </label>
                  <input
                    id="prod-supplier-input"
                    type="text"
                    value={formSupplier}
                    onChange={(e) => setFormSupplier(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label
                    htmlFor="prod-purchase-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Purchase Price (₹)
                  </label>
                  <input
                    id="prod-purchase-input"
                    type="number"
                    min={0}
                    required
                    value={formPurchasePrice}
                    onChange={(e) => setFormPurchasePrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-selling-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Selling Price (₹)
                  </label>
                  <input
                    id="prod-selling-input"
                    type="number"
                    min={1}
                    required
                    value={formSellingPrice}
                    onChange={(e) => setFormSellingPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-qty-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Available Qty
                  </label>
                  <input
                    id="prod-qty-input"
                    type="number"
                    min={0}
                    required
                    value={formQuantity}
                    onChange={(e) => setFormQuantity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-min-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Min Stock Level
                  </label>
                  <input
                    id="prod-min-input"
                    type="number"
                    min={1}
                    required
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="prod-expiry-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Expiry Date
                  </label>
                  <input
                    id="prod-expiry-input"
                    type="date"
                    value={formExpiryDate}
                    onChange={(e) => setFormExpiryDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
                  />
                </div>
                <div>
                  <label
                    htmlFor="prod-image-select"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Product Photography Preset
                  </label>
                  <select
                    id="prod-image-select"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs bg-white"
                  >
                    <option value={IMG_HOT_COFFEE}>
                      Artisan Hot Espresso & Latte Art
                    </option>
                    <option value={IMG_COLD_COFFEE}>
                      Chilled Cold Brew & Mocha Frappe
                    </option>
                    <option value={IMG_TEA}>
                      Darjeeling Tea & Ceremonial Matcha
                    </option>
                    <option value={IMG_BAKERY}>
                      Golden Croissant & Ganache Patisserie
                    </option>
                  </select>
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
                  {editingProduct ? 'Save Changes' : 'Add Product to Inventory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

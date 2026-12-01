import React from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  PackagePlus,
} from 'lucide-react';
import { AppNotification, NavSection, Product } from '../types';
import { evaluateInventoryStock } from '../utils/calculations';

interface NotificationsViewProps {
  notifications: AppNotification[];
  products: Product[];
  onMarkAllRead: () => Promise<void>;
  onMarkRead: (id: string) => Promise<void>;
  onQuickRestock: (productId: string, qtyToAdd: number) => Promise<void>;
  onNavigate: (section: NavSection) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  products,
  onMarkAllRead,
  onMarkRead,
  onQuickRestock,
  onNavigate,
}) => {
  const stockEval = evaluateInventoryStock(products);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#D9C3A5]/60">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B241C]">
            Real-Time Alerts & Restocking Notifications
          </h1>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            Automated stock threshold monitors, out-of-stock warnings, and
            replenishment activity logs
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3B241C] text-[#F8F3E9] text-xs font-semibold cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              Mark All Read ({unreadCount})
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('inventory')}
            className="px-4 py-2 rounded-xl bg-[#6B1F32] text-white text-xs font-semibold cursor-pointer"
          >
            Open Inventory Manager
          </button>
        </div>
      </div>

      {/* Live Low-Stock & Out-of-Stock Action Cards */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9C3A5]/60">
        <h2 className="font-display text-lg font-bold text-[#3B241C] mb-1">
          Active Restock Action Queue ({stockEval.alertCount} Items Below
          Minimum Level)
        </h2>
        <p className="text-xs text-[#252525]/65 mb-4">
          Replenish inventory directly from this alert console
        </p>

        {stockEval.alertCount === 0 ? (
          <div className="p-6 rounded-xl bg-[#39845A]/10 text-[#39845A] text-xs font-semibold text-center">
            All products are stocked above their minimum threshold.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {[...stockEval.outOfStockItems, ...stockEval.lowStockItems].map(
              (item) => (
                <div
                  key={item.product.id}
                  className="p-4 rounded-xl bg-[#F8F3E9] border border-[#D9534F]/50 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#D9534F] shrink-0" />
                      <span className="font-semibold text-sm text-[#3B241C]">
                        {item.product.name}
                      </span>
                    </div>
                    <p className="text-xs text-[#252525]/75 mt-1 font-mono-num">
                      Code: {item.product.productId} · Current:{' '}
                      <strong className="text-[#D9534F]">
                        {item.product.availableQuantity}
                      </strong>{' '}
                      · Min Required: {item.product.minStockLevel}
                    </p>
                    <p className="text-[11px] text-[#252525]/65 mt-0.5">
                      Supplier: {item.product.supplierName}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onQuickRestock(
                        item.product.id,
                        item.recommendedRestockQty
                      )
                    }
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#39845A] hover:bg-[#2c6846] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <PackagePlus className="w-3.5 h-3.5" />
                    Restock +{item.recommendedRestockQty}
                  </button>
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* System Notification Timeline */}
      <div className="bg-white rounded-2xl border border-[#D9C3A5]/60 divide-y divide-[#D9C3A5]/40">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`p-4 flex items-start justify-between gap-4 ${
              notif.read ? 'opacity-75' : 'bg-[#F8F3E9]/50'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                  notif.type === 'out_of_stock' || notif.type === 'low_stock'
                    ? 'bg-[#D9534F]/15 text-[#D9534F]'
                    : 'bg-[#39845A]/15 text-[#39845A]'
                }`}
              >
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-xs text-[#3B241C]">
                    {notif.title}
                  </h3>
                  {!notif.read && (
                    <span className="text-[10px] font-bold text-[#6B1F32]">
                      · NEW
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#252525]/75 mt-0.5">
                  {notif.message}
                </p>
                <p className="text-[11px] font-mono-num text-[#252525]/55 mt-1">
                  {new Date(notif.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {!notif.read && (
              <button
                type="button"
                onClick={() => onMarkRead(notif.id)}
                className="text-xs font-semibold text-[#6B1F32] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Mark Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

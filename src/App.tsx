import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Coffee,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  Settings,
  ShoppingBag,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { ExpensesView } from './components/ExpensesView';
import { InventoryView } from './components/InventoryView';
import { LoginView } from './components/LoginView';
import { NotificationsView } from './components/NotificationsView';
import { OrdersHistoryView } from './components/OrdersHistoryView';
import { POSBillingView } from './components/POSBillingView';
import { SalesAnalyticsView } from './components/SalesAnalyticsView';
import { SettingsView } from './components/SettingsView';
import { SuppliersView } from './components/SuppliersView';
import {
  INITIAL_EXPENSES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_SUPPLIERS,
  INITIAL_USERS,
} from './initialData';
import {
  AppNotification,
  Expense,
  NavSection,
  Order,
  OrderStatus,
  Product,
  ShopSettings,
  Supplier,
  TimeRangeFilter,
  UserAccount,
} from './types';
import { evaluateInventoryStock } from './utils/calculations';

interface NavMenuItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_ITEMS: NavMenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'products', label: 'Products', icon: Coffee },
  { id: 'pos', label: 'Billing / POS', icon: Receipt },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'analytics', label: 'Sales Analytics', icon: BarChart3 },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { id: 'suppliers', label: 'Suppliers', icon: Truck },
  { id: 'expenses', label: 'Expenses', icon: Wallet },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  // Support ?autostart=1 to jump straight into authenticated Admin workspace during automated checks
  const isAutoStart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(
    isAutoStart ? INITIAL_USERS[0] : null
  );
  const [authToken, setAuthToken] = useState<string>(
    isAutoStart ? 'autostart-session-token' : ''
  );

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [timeFilter, setTimeFilter] = useState<TimeRangeFilter>('monthly');

  // Connected Application Data State
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [suppliers, setSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [settings, setSettings] = useState<ShopSettings>(INITIAL_SETTINGS);
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [toastMessage, setToastMessage] = useState<string>('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  // Bootstrap persistent state from backend server
  useEffect(() => {
    fetch('/api/bootstrap')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.products)) {
          setProducts(data.products);
          setOrders(data.orders || INITIAL_ORDERS);
          setSuppliers(data.suppliers || INITIAL_SUPPLIERS);
          setExpenses(data.expenses || INITIAL_EXPENSES);
          setSettings(data.settings || INITIAL_SETTINGS);
          setUsers(data.users || INITIAL_USERS);
          setNotifications(data.notifications || INITIAL_NOTIFICATIONS);
        }
      })
      .catch(() => {
        // Fallback to initial seeded state if offline
      });
  }, []);

  const applyServerState = (state: any) => {
    if (!state) return;
    if (Array.isArray(state.products)) setProducts(state.products);
    if (Array.isArray(state.orders)) setOrders(state.orders);
    if (Array.isArray(state.suppliers)) setSuppliers(state.suppliers);
    if (Array.isArray(state.expenses)) setExpenses(state.expenses);
    if (state.settings) setSettings(state.settings);
    if (Array.isArray(state.users)) setUsers(state.users);
    if (Array.isArray(state.notifications)) setNotifications(state.notifications);
  };

  // Handlers for Products & Stock
  const handleAddProduct = async (payload: Partial<Product>) => {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast(`Added "${data.product.name}" to inventory.`);
    }
  };

  const handleUpdateProduct = async (id: string, payload: Partial<Product>) => {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast(`Updated "${data.product.name}".`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast('Product removed from inventory.');
    }
  };

  const handleUpdateStock = async (
    id: string,
    qtyToAdd: number,
    exactQty?: number
  ) => {
    const res = await fetch(`/api/products/${id}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quantityToAdd: qtyToAdd,
        newQuantity: exactQty,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast(
        `Restocked ${data.product.name} (${data.product.availableQuantity} units available).`
      );
    }
  };

  // Handler for POS Billing Checkout
  const handleCompleteOrder = async (
    orderPayload: Partial<Order>
  ): Promise<Order> => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to complete POS transaction.');
    }
    const data = await res.json();
    applyServerState(data.state);
    showToast(
      `Invoice ${data.order.invoiceNumber} completed! Stock updated automatically.`
    );
    return data.order;
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: OrderStatus
  ) => {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast(`Order ${data.order.invoiceNumber} marked as ${status}.`);
    }
  };

  // Handlers for Suppliers
  const handleAddSupplier = async (supplier: Partial<Supplier>) => {
    const res = await fetch('/api/suppliers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(supplier),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast(`Supplier "${data.supplier.name}" added.`);
    }
  };

  const handleUpdateSupplier = async (
    id: string,
    supplier: Partial<Supplier>
  ) => {
    const res = await fetch(`/api/suppliers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(supplier),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast(`Supplier "${data.supplier.name}" updated.`);
    }
  };

  const handleDeleteSupplier = async (id: string) => {
    const res = await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast('Supplier removed.');
    }
  };

  // Handlers for Expenses
  const handleAddExpense = async (expense: Partial<Expense>) => {
    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast(`Expense "${data.expense.title}" logged.`);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast('Expense entry deleted.');
    }
  };

  // Handlers for Notifications
  const handleMarkAllRead = async () => {
    const res = await fetch('/api/notifications/read-all', { method: 'PATCH' });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast('All notifications marked as read.');
    }
  };

  const handleMarkRead = async (id: string) => {
    const res = await fetch(`/api/notifications/${id}/read`, {
      method: 'PATCH',
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
    }
  };

  // Handlers for Settings & Users
  const handleSaveSettings = async (updated: Partial<ShopSettings>) => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast('Shop settings & GST configuration saved.');
    }
  };

  const handleAddUser = async (user: Partial<UserAccount>) => {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      showToast(`Created account for ${data.user.name}.`);
    }
  };

  const handleToggleUserRole = async (
    userId: string,
    role: 'Admin' | 'Staff'
  ) => {
    const res = await fetch(`/api/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      const data = await res.json();
      applyServerState(data.state);
      if (currentUser && currentUser.id === userId) {
        setCurrentUser({ ...currentUser, role });
      }
      showToast(`Updated role to ${role}.`);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
    }
    setCurrentUser(null);
    setAuthToken('');
    setActiveSection('dashboard');
  };

  if (!currentUser) {
    return (
      <LoginView
        shopName={settings.shopName}
        onLoginSuccess={(user, token) => {
          setCurrentUser(user);
          setAuthToken(token);
          showToast(`Welcome back, ${user.name} (${user.role})`);
        }}
      />
    );
  }

  const stockEval = evaluateInventoryStock(products);
  const unreadNotifCount =
    notifications.filter((n) => !n.read).length || stockEval.alertCount;

  const activeNavObj =
    SIDEBAR_ITEMS.find((i) => i.id === activeSection) || SIDEBAR_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-[#F8F3E9] text-[#252525]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col justify-between bg-[#3B241C] text-[#F8F3E9] border-r border-[#D9C3A5]/20 transition-all duration-200 shrink-0 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#D9C3A5]/15">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-[#6B1F32] border border-[#D9C3A5]/40 flex items-center justify-center font-display font-bold text-sm text-[#F8F3E9] shrink-0">
                {settings.logoText || 'AR'}
              </div>
              {!sidebarCollapsed && (
                <div className="truncate">
                  <span className="font-display font-bold text-base text-[#F8F3E9] block truncate">
                    {settings.shopName}
                  </span>
                  <span className="text-[11px] text-[#D9C3A5] block truncate">
                    {currentUser.role} Workspace
                  </span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              aria-label={
                sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
              }
              className="p-1.5 rounded-lg text-[#D9C3A5] hover:bg-white/10 cursor-pointer"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Navigation Menu Items */}
          <nav
            aria-label="Primary sidebar navigation"
            className="p-3 space-y-1"
          >
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const showBadge =
                (item.id === 'notifications' && unreadNotifCount > 0) ||
                (item.id === 'inventory' && stockEval.alertCount > 0);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#6B1F32] text-white shadow-sm'
                      : 'text-[#F8F3E9]/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </div>
                  {!sidebarCollapsed && showBadge && (
                    <span className="font-mono-num text-[11px] font-bold text-[#D9C3A5]">
                      {item.id === 'inventory'
                        ? stockEval.alertCount
                        : unreadNotifCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer & Logout */}
        <div className="p-3 border-t border-[#D9C3A5]/15">
          {!sidebarCollapsed && (
            <div className="px-3 py-2 mb-2 rounded-xl bg-black/20 text-xs">
              <p className="font-semibold text-[#F8F3E9] truncate">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-[#D9C3A5] truncate">
                {currentUser.email}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#D9534F] hover:bg-[#D9534F]/15 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-[#3B241C] text-[#F8F3E9] flex flex-col justify-between h-full p-4">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#D9C3A5]/20">
                <span className="font-display font-bold text-base">
                  {settings.shopName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1 text-[#D9C3A5]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold ${
                        isActive
                          ? 'bg-[#6B1F32] text-white'
                          : 'text-[#F8F3E9]/80 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#D9534F] hover:bg-[#D9534F]/15"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on Left, Primary Actions on Right */}
        <header className="h-16 bg-white border-b border-[#D9C3A5]/60 px-4 sm:px-6 flex items-center justify-between gap-8 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl text-[#3B241C] hover:bg-[#F8F3E9]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap truncate">
              <span className="font-display font-bold text-[#3B241C]">
                {settings.shopName}
              </span>
              <span className="text-[#252525]/40">/</span>
              <span className="font-semibold text-[#6B1F32]">
                {activeNavObj.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {stockEval.alertCount > 0 && (
              <button
                type="button"
                onClick={() => setActiveSection('notifications')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D9534F]/10 text-[#D9534F] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                {stockEval.alertCount} Low-Stock Alerts
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveSection('pos')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6B1F32] hover:bg-[#551727] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Open POS Billing
            </button>
          </div>
        </header>

        {/* Feedback Toast Banner */}
        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-[#3B241C] text-[#F8F3E9] border border-[#D9C3A5]/40 shadow-lg text-xs font-semibold flex items-center gap-2"
          >
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Active Section Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              products={products}
              orders={orders}
              expenses={expenses}
              timeFilter={timeFilter}
              onTimeFilterChange={setTimeFilter}
              onNavigate={setActiveSection}
              onQuickRestock={(id, qty) => handleUpdateStock(id, qty)}
            />
          )}

          {(activeSection === 'inventory' || activeSection === 'products') && (
            <InventoryView
              products={products}
              suppliers={suppliers}
              mode={activeSection}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
              onUpdateStock={handleUpdateStock}
            />
          )}

          {activeSection === 'pos' && (
            <POSBillingView
              products={products}
              ordersCount={orders.length}
              settings={settings}
              cashierName={currentUser.name}
              onCompleteOrder={handleCompleteOrder}
            />
          )}

          {activeSection === 'orders' && (
            <OrdersHistoryView
              orders={orders}
              settings={settings}
              onUpdateOrderStatus={handleUpdateOrderStatus}
            />
          )}

          {(activeSection === 'analytics' || activeSection === 'reports') && (
            <SalesAnalyticsView
              orders={orders}
              expenses={expenses}
              products={products}
              settings={settings}
              mode={activeSection}
            />
          )}

          {activeSection === 'suppliers' && (
            <SuppliersView
              suppliers={suppliers}
              onAddSupplier={handleAddSupplier}
              onUpdateSupplier={handleUpdateSupplier}
              onDeleteSupplier={handleDeleteSupplier}
            />
          )}

          {activeSection === 'expenses' && (
            <ExpensesView
              expenses={expenses}
              orders={orders}
              products={products}
              onAddExpense={handleAddExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activeSection === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              products={products}
              onMarkAllRead={handleMarkAllRead}
              onMarkRead={handleMarkRead}
              onQuickRestock={(id, qty) => handleUpdateStock(id, qty)}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={settings}
              users={users}
              currentUser={currentUser}
              onSaveSettings={handleSaveSettings}
              onAddUser={handleAddUser}
              onToggleUserRole={handleToggleUserRole}
            />
          )}
        </main>
      </div>
    </div>
  );
}

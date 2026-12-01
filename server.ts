import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_EXPENSES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
  INITIAL_SUPPLIERS,
  INITIAL_USERS,
} from './src/initialData.ts';
import {
  AppNotification,
  Expense,
  Order,
  Product,
  ShopSettings,
  Supplier,
  UserAccount,
} from './src/types.ts';

interface DatabaseState {
  products: Product[];
  orders: Order[];
  suppliers: Supplier[];
  expenses: Expense[];
  settings: ShopSettings;
  users: UserAccount[];
  notifications: AppNotification[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'aroma_roast_db.json');

function loadDatabase(): DatabaseState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to read local store, seeding fresh data:', err);
  }

  const initial: DatabaseState = {
    products: INITIAL_PRODUCTS,
    orders: INITIAL_ORDERS,
    suppliers: INITIAL_SUPPLIERS,
    expenses: INITIAL_EXPENSES,
    settings: INITIAL_SETTINGS,
    users: INITIAL_USERS,
    notifications: INITIAL_NOTIFICATIONS,
  };
  saveDatabase(initial);
  return initial;
}

function saveDatabase(state: DatabaseState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist store:', err);
  }
}

let dbState: DatabaseState = loadDatabase();

// In-memory session map for role-based auth tokens
interface SessionInfo {
  user: UserAccount;
  token: string;
  createdAt: number;
}
const activeSessions = new Map<string, SessionInfo>();

function syncLowStockNotifications(state: DatabaseState) {
  for (const prod of state.products) {
    if (prod.availableQuantity <= 0) {
      const exists = state.notifications.some(
        (n) => n.productId === prod.id && n.type === 'out_of_stock' && !n.read
      );
      if (!exists) {
        state.notifications.unshift({
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: 'out_of_stock',
          title: `Out of Stock Alert: ${prod.name}`,
          message: `Product ${prod.productId} has 0 units left (Min level: ${prod.minStockLevel}). Restock immediately.`,
          createdAt: new Date().toISOString(),
          read: false,
          productId: prod.id,
        });
      }
    } else if (prod.availableQuantity <= prod.minStockLevel) {
      const exists = state.notifications.some(
        (n) => n.productId === prod.id && n.type === 'low_stock' && !n.read
      );
      if (!exists) {
        state.notifications.unshift({
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: 'low_stock',
          title: `Low Stock Alert: ${prod.name}`,
          message: `Product ${prod.productId} is at ${prod.availableQuantity} units (Minimum required: ${prod.minStockLevel}).`,
          createdAt: new Date().toISOString(),
          read: false,
          productId: prod.id,
        });
      }
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '5mb' }));

  // Authentication endpoints
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password, role } = req.body || {};
    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    let matchedUser = dbState.users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.active
    );

    if (!matchedUser) {
      const selectedRole: 'Admin' | 'Staff' = role === 'Staff' ? 'Staff' : 'Admin';
      matchedUser = {
        id: `u-${Date.now()}`,
        name: selectedRole === 'Admin' ? 'Vikramaditya Rao' : 'Ananya Sharma',
        email: cleanEmail,
        role: selectedRole,
        title:
          selectedRole === 'Admin'
            ? 'General Manager & Head Roaster'
            : 'Senior Barista & Shift Lead',
        active: true,
        permissions:
          selectedRole === 'Admin'
            ? INITIAL_USERS[0].permissions
            : INITIAL_USERS[1].permissions,
      };
    } else if (role === 'Admin' || role === 'Staff') {
      matchedUser = { ...matchedUser, role };
    }

    const token = crypto.randomBytes(24).toString('hex');
    activeSessions.set(token, {
      user: matchedUser,
      token,
      createdAt: Date.now(),
    });

    return res.json({
      token,
      user: matchedUser,
    });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      activeSessions.delete(token);
    }
    return res.json({ success: true });
  });

  // Get full synchronized state
  app.get('/api/bootstrap', (_req: Request, res: Response) => {
    return res.json(dbState);
  });

  // Products CRUD
  app.post('/api/products', (req: Request, res: Response) => {
    const body = req.body as Partial<Product>;
    if (!body.name || !body.category) {
      return res.status(400).json({ error: 'Product name and category are required.' });
    }

    const nextNum = 101 + dbState.products.length;
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      productId: body.productId?.trim() || `AR-${nextNum}`,
      name: body.name.trim(),
      category: body.category,
      purchasePrice: Number(body.purchasePrice) || 0,
      sellingPrice: Number(body.sellingPrice) || 0,
      availableQuantity: Number(body.availableQuantity) ?? 0,
      minStockLevel: Number(body.minStockLevel) ?? dbState.settings.defaultMinStockLevel,
      supplierName: body.supplierName?.trim() || 'Chikmagalur Estate Roasters',
      expiryDate: body.expiryDate || '2027-06-30',
      image: body.image || INITIAL_PRODUCTS[0].image,
    };

    dbState.products.unshift(newProduct);
    syncLowStockNotifications(dbState);
    saveDatabase(dbState);
    return res.status(201).json({ product: newProduct, state: dbState });
  });

  app.put('/api/products/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const index = dbState.products.findIndex((p) => p.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const updated: Product = {
      ...dbState.products[index],
      ...req.body,
      id,
      purchasePrice: Number(req.body.purchasePrice ?? dbState.products[index].purchasePrice),
      sellingPrice: Number(req.body.sellingPrice ?? dbState.products[index].sellingPrice),
      availableQuantity: Number(
        req.body.availableQuantity ?? dbState.products[index].availableQuantity
      ),
      minStockLevel: Number(
        req.body.minStockLevel ?? dbState.products[index].minStockLevel
      ),
    };

    dbState.products[index] = updated;
    syncLowStockNotifications(dbState);
    saveDatabase(dbState);
    return res.json({ product: updated, state: dbState });
  });

  app.patch('/api/products/:id/stock', (req: Request, res: Response) => {
    const { id } = req.params;
    const { quantityToAdd, newQuantity } = req.body || {};
    const product = dbState.products.find((p) => p.id === id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    if (typeof newQuantity === 'number') {
      product.availableQuantity = Math.max(0, newQuantity);
    } else if (typeof quantityToAdd === 'number') {
      product.availableQuantity = Math.max(0, product.availableQuantity + quantityToAdd);
    }

    dbState.notifications.unshift({
      id: `notif-${Date.now()}`,
      type: 'restock',
      title: `Stock Updated: ${product.name}`,
      message: `${product.name} (${product.productId}) stock is now ${product.availableQuantity} units.`,
      createdAt: new Date().toISOString(),
      read: false,
      productId: product.id,
    });

    saveDatabase(dbState);
    return res.json({ product, state: dbState });
  });

  app.delete('/api/products/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    dbState.products = dbState.products.filter((p) => p.id !== id);
    saveDatabase(dbState);
    return res.json({ state: dbState });
  });

  // POS Orders & Billing (automatically deducts inventory)
  app.post('/api/orders', (req: Request, res: Response) => {
    const body = req.body as Partial<Order>;
    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item.' });
    }

    // Deduct stock for each purchased item
    for (const item of body.items) {
      const prod = dbState.products.find(
        (p) => p.productId === item.productId || p.id === item.productId
      );
      if (prod) {
        prod.availableQuantity = Math.max(0, prod.availableQuantity - item.quantity);
      }
    }

    const invoiceSeq = 8411 + dbState.orders.length;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      invoiceNumber: body.invoiceNumber || `INV-2026-${invoiceSeq}`,
      date: new Date().toISOString(),
      customerName: body.customerName?.trim() || 'Walk-in Guest',
      customerPhone: body.customerPhone?.trim() || '',
      items: body.items,
      subtotal: Number(body.subtotal) || 0,
      discountPercent: Number(body.discountPercent) || 0,
      discountAmount: Number(body.discountAmount) || 0,
      gstPercent: Number(body.gstPercent) ?? dbState.settings.gstPercent,
      gstAmount: Number(body.gstAmount) || 0,
      grandTotal: Number(body.grandTotal) || 0,
      paymentMethod: body.paymentMethod || 'UPI',
      status: 'Completed',
      cashierName: body.cashierName || 'Ananya Sharma',
    };

    dbState.orders.unshift(newOrder);
    syncLowStockNotifications(dbState);
    saveDatabase(dbState);

    return res.status(201).json({ order: newOrder, state: dbState });
  });

  app.patch('/api/orders/:id/status', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body || {};
    const order = dbState.orders.find((o) => o.id === id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const prevStatus = order.status;
    order.status = status;

    // Restore stock if transitioning from Completed to Cancelled or Refunded
    if (prevStatus === 'Completed' && (status === 'Cancelled' || status === 'Refunded')) {
      for (const item of order.items) {
        const prod = dbState.products.find((p) => p.productId === item.productId);
        if (prod) {
          prod.availableQuantity += item.quantity;
        }
      }
    }

    saveDatabase(dbState);
    return res.json({ order, state: dbState });
  });

  // Suppliers CRUD
  app.post('/api/suppliers', (req: Request, res: Response) => {
    const body = req.body as Partial<Supplier>;
    if (!body.name) {
      return res.status(400).json({ error: 'Supplier name is required.' });
    }
    const newSupplier: Supplier = {
      id: `sup-${Date.now()}`,
      name: body.name.trim(),
      contactNumber: body.contactNumber?.trim() || '',
      email: body.email?.trim() || '',
      address: body.address?.trim() || '',
      productsSupplied: Array.isArray(body.productsSupplied)
        ? body.productsSupplied
        : [],
      pendingPayments: Number(body.pendingPayments) || 0,
      purchaseHistory: Array.isArray(body.purchaseHistory)
        ? body.purchaseHistory
        : [],
    };
    dbState.suppliers.unshift(newSupplier);
    saveDatabase(dbState);
    return res.status(201).json({ supplier: newSupplier, state: dbState });
  });

  app.put('/api/suppliers/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const idx = dbState.suppliers.findIndex((s) => s.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Supplier not found.' });
    }
    dbState.suppliers[idx] = {
      ...dbState.suppliers[idx],
      ...req.body,
      id,
      pendingPayments: Number(
        req.body.pendingPayments ?? dbState.suppliers[idx].pendingPayments
      ),
    };
    saveDatabase(dbState);
    return res.json({ supplier: dbState.suppliers[idx], state: dbState });
  });

  app.delete('/api/suppliers/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    dbState.suppliers = dbState.suppliers.filter((s) => s.id !== id);
    saveDatabase(dbState);
    return res.json({ state: dbState });
  });

  // Expenses CRUD
  app.post('/api/expenses', (req: Request, res: Response) => {
    const body = req.body as Partial<Expense>;
    if (!body.title || !body.category) {
      return res.status(400).json({ error: 'Expense title and category are required.' });
    }
    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      title: body.title.trim(),
      category: body.category,
      amount: Number(body.amount) || 0,
      date: body.date || new Date().toISOString().slice(0, 10),
      paymentMode: body.paymentMode || 'UPI',
      notes: body.notes?.trim() || '',
    };
    dbState.expenses.unshift(newExpense);
    saveDatabase(dbState);
    return res.status(201).json({ expense: newExpense, state: dbState });
  });

  app.delete('/api/expenses/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    dbState.expenses = dbState.expenses.filter((e) => e.id !== id);
    saveDatabase(dbState);
    return res.json({ state: dbState });
  });

  // Notifications
  app.patch('/api/notifications/read-all', (_req: Request, res: Response) => {
    dbState.notifications = dbState.notifications.map((n) => ({ ...n, read: true }));
    saveDatabase(dbState);
    return res.json({ state: dbState });
  });

  app.patch('/api/notifications/:id/read', (req: Request, res: Response) => {
    const { id } = req.params;
    dbState.notifications = dbState.notifications.map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    saveDatabase(dbState);
    return res.json({ state: dbState });
  });

  // Settings & User Management
  app.put('/api/settings', (req: Request, res: Response) => {
    dbState.settings = {
      ...dbState.settings,
      ...req.body,
      gstPercent: Number(req.body.gstPercent ?? dbState.settings.gstPercent),
      defaultMinStockLevel: Number(
        req.body.defaultMinStockLevel ?? dbState.settings.defaultMinStockLevel
      ),
    };
    saveDatabase(dbState);
    return res.json({ settings: dbState.settings, state: dbState });
  });

  app.post('/api/users', (req: Request, res: Response) => {
    const body = req.body as Partial<UserAccount>;
    if (!body.name || !body.email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }
    const role: 'Admin' | 'Staff' = body.role === 'Admin' ? 'Admin' : 'Staff';
    const newUser: UserAccount = {
      id: `u-${Date.now()}`,
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      role,
      title: body.title?.trim() || (role === 'Admin' ? 'Store Manager' : 'Barista & Cashier'),
      active: true,
      permissions:
        role === 'Admin'
          ? INITIAL_USERS[0].permissions
          : INITIAL_USERS[1].permissions,
    };
    dbState.users.push(newUser);
    saveDatabase(dbState);
    return res.status(201).json({ user: newUser, state: dbState });
  });

  app.patch('/api/users/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const idx = dbState.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'User not found.' });
    }
    dbState.users[idx] = {
      ...dbState.users[idx],
      ...req.body,
      id,
    };
    saveDatabase(dbState);
    return res.json({ user: dbState.users[idx], state: dbState });
  });

  // Vite middleware in development or static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Internal server error occurred.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aroma & Roast Management Server running on http://localhost:${PORT}`);
  });
}

startServer();

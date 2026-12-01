import React, { useState } from 'react';
import {
  Building,
  CheckCircle2,
  Percent,
  Shield,
  UserPlus,
} from 'lucide-react';
import { ShopSettings, UserAccount } from '../types';

interface SettingsViewProps {
  settings: ShopSettings;
  users: UserAccount[];
  currentUser: UserAccount;
  onSaveSettings: (updated: Partial<ShopSettings>) => Promise<void>;
  onAddUser: (user: Partial<UserAccount>) => Promise<void>;
  onToggleUserRole: (userId: string, role: 'Admin' | 'Staff') => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  users,
  currentUser,
  onSaveSettings,
  onAddUser,
  onToggleUserRole,
}) => {
  const [formState, setFormState] = useState<ShopSettings>(settings);
  const [savedBanner, setSavedBanner] = useState(false);

  // Add staff/admin form
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'Admin' | 'Staff'>('Staff');
  const [newUserTitle, setNewUserTitle] = useState('Barista & POS Cashier');

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const gst = Number(formState.gstPercent) || 5;
    await onSaveSettings({
      ...formState,
      gstPercent: gst,
      cgstPercent: Number((gst / 2).toFixed(2)),
      sgstPercent: Number((gst / 2).toFixed(2)),
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    await onAddUser({
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      title: newUserTitle.trim(),
    });
    setNewUserName('');
    setNewUserEmail('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9C3A5]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#3B241C]">
            Shop Configuration, GST Tax & User Permissions
          </h1>
          <p className="text-xs text-[#252525]/70 mt-0.5">
            Configure roastery identity, INR (₹) currency, GST rates, default
            minimum stock alerts, and role-based access
          </p>
        </div>
        {savedBanner && (
          <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#39845A]/15 text-[#39845A] text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Configuration Saved Successfully
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Shop Identity, GST & Inventory Threshold Settings */}
        <form
          onSubmit={handleSettingsSubmit}
          className="lg:col-span-7 bg-white p-6 rounded-2xl border border-[#D9C3A5]/60 space-y-5"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#D9C3A5]/40">
            <Building className="w-5 h-5 text-[#6B1F32]" />
            <h2 className="font-display text-lg font-bold text-[#3B241C]">
              Shop Identity & Contact Details
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div className="sm:col-span-3">
              <label
                htmlFor="set-shop-name"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Shop Name
              </label>
              <input
                id="set-shop-name"
                type="text"
                required
                value={formState.shopName}
                onChange={(e) =>
                  setFormState({ ...formState, shopName: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="set-logo-text"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Logo Monogram
              </label>
              <input
                id="set-logo-text"
                type="text"
                maxLength={3}
                value={formState.logoText}
                onChange={(e) =>
                  setFormState({ ...formState, logoText: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-bold text-center"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="set-address"
              className="block text-xs font-semibold text-[#3B241C] mb-1"
            >
              Shop Address
            </label>
            <input
              id="set-address"
              type="text"
              value={formState.address}
              onChange={(e) =>
                setFormState({ ...formState, address: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="set-phone"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Contact Phone
              </label>
              <input
                id="set-phone"
                type="text"
                value={formState.phone}
                onChange={(e) =>
                  setFormState({ ...formState, phone: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
              />
            </div>
            <div>
              <label
                htmlFor="set-email"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Official Email
              </label>
              <input
                id="set-email"
                type="email"
                value={formState.email}
                onChange={(e) =>
                  setFormState({ ...formState, email: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
              />
            </div>
          </div>

          {/* GST, Currency & Minimum Stock Section */}
          <div className="pt-4 border-t border-[#D9C3A5]/40 flex items-center gap-2">
            <Percent className="w-5 h-5 text-[#6B1F32]" />
            <h2 className="font-display text-lg font-bold text-[#3B241C]">
              GST, Currency (INR ₹) & Stock Thresholds
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label
                htmlFor="set-gstin"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                GSTIN Registration Number
              </label>
              <input
                id="set-gstin"
                type="text"
                value={formState.gstNumber}
                onChange={(e) =>
                  setFormState({ ...formState, gstNumber: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
              />
            </div>
            <div>
              <label
                htmlFor="set-gst-percent"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                GST Tax Rate (%)
              </label>
              <input
                id="set-gst-percent"
                type="number"
                min={0}
                max={28}
                step={0.5}
                value={formState.gstPercent}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    gstPercent: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
              />
            </div>
            <div>
              <label
                htmlFor="set-min-stock"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Default Min Stock Level
              </label>
              <input
                id="set-min-stock"
                type="number"
                min={1}
                value={formState.defaultMinStockLevel}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    defaultMinStockLevel: Number(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs font-mono-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="set-currency"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Currency Configuration
              </label>
              <input
                id="set-currency"
                type="text"
                disabled
                value={`${formState.currencyCode} (${formState.currencySymbol}) — Indian Rupee`}
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] bg-[#F8F3E9] text-xs font-semibold text-[#3B241C]"
              />
            </div>
            <div>
              <label
                htmlFor="set-footer-msg"
                className="block text-xs font-semibold text-[#3B241C] mb-1"
              >
                Receipt Thank-You Footer
              </label>
              <input
                id="set-footer-msg"
                type="text"
                value={formState.receiptFooterMessage}
                onChange={(e) =>
                  setFormState({
                    ...formState,
                    receiptFooterMessage: e.target.value,
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#6B1F32] hover:bg-[#551727] text-white text-xs font-semibold cursor-pointer"
            >
              Save Shop & Tax Configuration
            </button>
          </div>
        </form>

        {/* Right 5 Columns: User Profile & Admin/Staff Role Management */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active User Profile Card */}
          <div className="bg-[#3B241C] text-[#F8F3E9] p-5 rounded-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#D9C3A5]">
                  Active Signed-In Profile
                </p>
                <h2 className="font-display text-xl font-bold mt-0.5">
                  {currentUser.name}
                </h2>
                <p className="text-xs text-[#D9C3A5] mt-0.5">
                  {currentUser.title} · {currentUser.email}
                </p>
              </div>
              <span className="px-3 py-1 rounded-lg bg-[#6B1F32] text-white text-xs font-bold">
                {currentUser.role}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-[#D9C3A5]/25 text-xs">
              <p className="text-[#D9C3A5] font-semibold mb-1.5">
                Active Role Permissions:
              </p>
              <p className="text-[#F8F3E9]/85 leading-relaxed">
                {currentUser.permissions.join(' · ')}
              </p>
            </div>
          </div>

          {/* Admin & Staff Management */}
          <div className="bg-white p-5 rounded-2xl border border-[#D9C3A5]/60 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[#D9C3A5]/40">
              <Shield className="w-5 h-5 text-[#6B1F32]" />
              <h2 className="font-display text-lg font-bold text-[#3B241C]">
                Admin & Staff Team Directory
              </h2>
            </div>

            <div className="space-y-2.5">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="p-3 rounded-xl bg-[#F8F3E9] border border-[#D9C3A5]/60 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#3B241C]">
                      {u.name}{' '}
                      <span className="text-[#6B1F32] font-bold">
                        · {u.role}
                      </span>
                    </p>
                    <p className="text-[11px] text-[#252525]/70">
                      {u.title} · {u.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onToggleUserRole(
                        u.id,
                        u.role === 'Admin' ? 'Staff' : 'Admin'
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-[#D9C3A5] bg-white hover:bg-[#D9C3A5]/30 text-[#3B241C] font-semibold text-[11px] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Switch to {u.role === 'Admin' ? 'Staff' : 'Admin'}
                  </button>
                </div>
              ))}
            </div>

            {/* Add Team Member Form */}
            <form
              onSubmit={handleCreateUser}
              className="pt-3 border-t border-[#D9C3A5]/40 space-y-3"
            >
              <p className="text-xs font-semibold text-[#3B241C] flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-[#6B1F32]" />
                Add Staff or Manager Account
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Full Name"
                  aria-label="New user full name"
                  className="px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                />
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="Email Address"
                  aria-label="New user email address"
                  className="px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newUserTitle}
                  onChange={(e) => setNewUserTitle(e.target.value)}
                  placeholder="Job Title (e.g. Head Barista)"
                  aria-label="New user job title"
                  className="px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs"
                />
                <select
                  value={newUserRole}
                  onChange={(e) =>
                    setNewUserRole(e.target.value as 'Admin' | 'Staff')
                  }
                  aria-label="New user role"
                  className="px-3 py-2 rounded-xl border border-[#D9C3A5] text-xs bg-white"
                >
                  <option value="Staff">Staff (Barista & POS)</option>
                  <option value="Admin">Admin (Full Manager Access)</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2 px-4 rounded-xl bg-[#3B241C] hover:bg-[#281813] text-[#F8F3E9] text-xs font-semibold cursor-pointer"
              >
                Create Team Account
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

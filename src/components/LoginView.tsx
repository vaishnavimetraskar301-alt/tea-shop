import React, { useState } from 'react';
import { Coffee, Eye, EyeOff, Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { HERO_LOGIN_IMAGE } from '../initialData';
import { UserAccount } from '../types';

interface LoginViewProps {
  onLoginSuccess: (user: UserAccount, token: string) => void;
  shopName: string;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLoginSuccess,
  shopName,
}) => {
  const [role, setRole] = useState<'Admin' | 'Staff'>('Admin');
  const [email, setEmail] = useState('admin@aromaroast.in');
  const [password, setPassword] = useState('Roastery@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleRoleSelect = (selectedRole: 'Admin' | 'Staff') => {
    setRole(selectedRole);
    setError('');
    if (selectedRole === 'Admin') {
      setEmail('admin@aromaroast.in');
      setPassword('Roastery@2026');
    } else {
      setEmail('staff@aromaroast.in');
      setPassword('Barista@2026');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, role }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Authentication failed.');
      }

      const data = await response.json();
      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#3B241C] text-[#252525]">
      {/* Left Hero Atmospheric Roastery Panel */}
      <div className="relative lg:w-7/12 min-h-[340px] lg:min-h-screen flex flex-col justify-between p-8 lg:p-14 overflow-hidden">
        <img
          src={HERO_LOGIN_IMAGE}
          alt="Aroma & Roast Roastery Interior"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#3B241C]/95 via-[#3B241C]/65 to-[#3B241C]/40" />

        {/* Top Brand Emblem */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-[#6B1F32] border border-[#D9C3A5]/40 flex items-center justify-center text-[#F8F3E9] shadow-md">
            <Coffee className="w-6 h-6" />
          </div>
          <div>
            <span className="font-display text-2xl font-bold tracking-tight text-[#F8F3E9] block">
              {shopName}
            </span>
            <span className="text-xs text-[#D9C3A5] tracking-wide">
              Est. 2018 · Specialty Roastery & Fine Tea Lounge
            </span>
          </div>
        </div>

        {/* Bottom Editorial Story & Highlights */}
        <div className="relative z-10 max-w-xl my-auto py-8">
          <p className="text-xs uppercase tracking-widest text-[#D9C3A5] mb-3 font-medium">
            Hospitality & Retail Operations Suite
          </p>
          <h1
            className="font-display text-3xl lg:text-5xl font-bold text-[#F8F3E9] leading-tight mb-4"
            style={{ textWrap: 'balance' }}
          >
            Crafted for the Art of Fine Coffee & Tea Commerce.
          </h1>
          <p className="text-sm lg:text-base text-[#F8F3E9]/85 leading-relaxed mb-8">
            Manage single-origin bean inventory, real-time low-stock alerts, rapid
            GST point-of-sale billing, supplier ledgers, and daily profit analytics
            from one unified workspace.
          </p>

          <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#D9C3A5]/25 text-[#F8F3E9]">
            <div>
              <p className="font-mono-num text-xl lg:text-2xl font-bold text-[#D9C3A5]">
                100%
              </p>
              <p className="text-xs text-[#F8F3E9]/75 mt-0.5">
                Real-Time Stock Sync
              </p>
            </div>
            <div>
              <p className="font-mono-num text-xl lg:text-2xl font-bold text-[#D9C3A5]">
                GST 5%
              </p>
              <p className="text-xs text-[#F8F3E9]/75 mt-0.5">
                Automated Tax Invoices
              </p>
            </div>
            <div>
              <p className="font-mono-num text-xl lg:text-2xl font-bold text-[#D9C3A5]">
                2 Roles
              </p>
              <p className="text-xs text-[#F8F3E9]/75 mt-0.5">
                Admin & Barista Access
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#D9C3A5]/80 flex items-center justify-between">
          <span>Indiranagar Flagship Roastery · Bengaluru</span>
          <span>INR (₹) Commercial Edition</span>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="lg:w-5/12 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-[#F8F3E9]">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#D9C3A5]/60 p-8 sm:p-10 shadow-sm">
          <div className="mb-7">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3B241C]">
              Welcome Back
            </h2>
            <p className="text-sm text-[#252525]/70 mt-1.5">
              Sign in to access your coffeehouse dashboard and POS terminal.
            </p>
          </div>

          {/* Role Switcher */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-[#3B241C] mb-2">
              Select Access Role
            </label>
            <div className="grid grid-cols-2 gap-2.5 p-1 bg-[#F8F3E9] rounded-xl border border-[#D9C3A5]/60">
              <button
                type="button"
                onClick={() => handleRoleSelect('Admin')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  role === 'Admin'
                    ? 'bg-[#6B1F32] text-white shadow-sm'
                    : 'text-[#3B241C] hover:bg-[#D9C3A5]/30'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin / Manager
              </button>
              <button
                type="button"
                onClick={() => handleRoleSelect('Staff')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  role === 'Staff'
                    ? 'bg-[#6B1F32] text-white shadow-sm'
                    : 'text-[#3B241C] hover:bg-[#D9C3A5]/30'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                Staff / Barista
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-[#D9534F]/10 border border-[#D9534F] text-[#D9534F] text-xs font-medium"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#3B241C] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#3B241C]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aromaroast.in"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D9C3A5] bg-[#F8F3E9]/50 text-sm text-[#252525] focus:outline-none focus:border-[#6B1F32] transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#3B241C] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#3B241C]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-[#D9C3A5] bg-[#F8F3E9]/50 text-sm text-[#252525] focus:outline-none focus:border-[#6B1F32] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3B241C]/60 hover:text-[#6B1F32] p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer text-[#252525]/80 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#D9C3A5] text-[#6B1F32] focus:ring-[#6B1F32]"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetEmail(email);
                  setResetSent(false);
                  setForgotModalOpen(true);
                }}
                className="font-semibold text-[#6B1F32] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#6B1F32] hover:bg-[#551727] text-white font-semibold text-sm transition-colors shadow-sm cursor-pointer disabled:opacity-60"
            >
              {loading
                ? 'Authenticating Workspace...'
                : `Sign In as ${role}`}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#D9C3A5]/40 text-xs text-[#252525]/70 space-y-1">
            <p className="font-semibold text-[#3B241C]">
              Quick Demo Credentials (Pre-filled):
            </p>
            <p>
              Admin: <span className="font-mono-num">admin@aromaroast.in</span> ·
              Full Analytics, Settings & Ledger
            </p>
            <p>
              Staff: <span className="font-mono-num">staff@aromaroast.in</span> ·
              POS Billing, Orders & Stock Alerts
            </p>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-password-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="bg-white rounded-2xl border border-[#D9C3A5] max-w-md w-full p-6 shadow-xl">
            <h3
              id="forgot-password-title"
              className="font-display text-xl font-bold text-[#3B241C]"
            >
              Reset Account Password
            </h3>
            <p className="text-xs text-[#252525]/70 mt-1">
              Enter your registered staff or manager email address to receive a
              recovery link.
            </p>

            {resetSent ? (
              <div className="mt-4 p-4 rounded-xl bg-[#39845A]/10 border border-[#39845A] text-[#39845A] text-xs space-y-2">
                <p className="font-semibold">
                  Password recovery instructions dispatched!
                </p>
                <p>
                  A temporary reset link has been sent to{' '}
                  <span className="font-mono-num font-semibold">{resetEmail}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(false)}
                  className="mt-2 inline-block px-4 py-2 rounded-lg bg-[#39845A] text-white font-semibold"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handlePasswordReset} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="reset-email-input"
                    className="block text-xs font-semibold text-[#3B241C] mb-1"
                  >
                    Registered Email
                  </label>
                  <input
                    id="reset-email-input"
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9C3A5] text-sm"
                  />
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setForgotModalOpen(false)}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-[#3B241C] hover:bg-[#F8F3E9]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#6B1F32] text-white hover:bg-[#551727]"
                  >
                    Send Recovery Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

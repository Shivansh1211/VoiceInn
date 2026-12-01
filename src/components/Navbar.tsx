import React from 'react';
import { Bell, Mic, RotateCcw, Store, Warehouse } from 'lucide-react';
import { UserRole } from '../types/domain';

interface NavbarProps {
  role: UserRole;
  onSwitchRole: (role: UserRole) => void;
  unreadNotifications: number;
  onOpenNotifications?: () => void;
  onResetDemo: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  role,
  onSwitchRole,
  unreadNotifications,
  onOpenNotifications,
  onResetDemo,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
            <Mic className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                Voice<span className="text-emerald-600">Inn</span>
              </span>
              <span className="hidden rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-block">
                B2B Voice Ordering
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500">Just Speak. We&apos;ll Connect.</p>
          </div>
        </div>

        {/* Role Switcher + Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <nav
            aria-label="Role Switcher"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => onSwitchRole('SHOPKEEPER')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                role === 'SHOPKEEPER'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Store className="h-4 w-4" />
              <span>Shopkeeper</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchRole('DISTRIBUTOR')}
              className={`relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                role === 'DISTRIBUTOR'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Warehouse className="h-4 w-4" />
              <span>Distributor</span>
              {unreadNotifications > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[11px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </nav>

          {onOpenNotifications && unreadNotifications > 0 && (
            <button
              type="button"
              onClick={onOpenNotifications}
              title="View incoming notifications"
              className="relative hidden rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-100 sm:inline-flex"
            >
              <Bell className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onResetDemo}
            title="Reset demo orders"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
};

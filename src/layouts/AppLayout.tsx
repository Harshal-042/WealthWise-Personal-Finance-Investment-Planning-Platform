import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarClock,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Target,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const USER_NAV: Array<{ section: string; items: NavItem[] }> = [
  {
    section: 'Planning',
    items: [
      { to: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/app/profile', label: 'Financial Profile', icon: UserCheck },
      { to: '/app/recommendations', label: 'Recommendations', icon: Compass },
      { to: '/app/health', label: 'Financial Health', icon: Activity },
      { to: '/app/comparison', label: 'Risk Comparison', icon: BarChart3 },
    ],
  },
  {
    section: 'Tools & Education',
    items: [
      { to: '/app/goals', label: 'Financial Goals', icon: Target },
      { to: '/app/calculators', label: 'Calculators', icon: Calculator },
      { to: '/app/learn', label: 'Learning Center', icon: BookOpen },
      { to: '/app/advisors', label: 'Advisor Demo', icon: CalendarClock },
    ],
  },
  {
    section: 'Account',
    items: [{ to: '/app/settings', label: 'Settings', icon: Settings }],
  },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const currentLabel = (() => {
    for (const group of USER_NAV) {
      const match = group.items.find((i) => location.pathname.startsWith(i.to));
      if (match) return match.label;
    }
    if (location.pathname.startsWith('/admin')) return 'Admin Console';
    return 'Workspace';
  })();

  const renderNavLinks = (onSelect?: () => void) => (
    <div className="space-y-6">
      {USER_NAV.map((group) => (
        <div key={group.section}>
          <p className="px-3 mb-2 text-xs font-medium text-slate-400">{group.section}</p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onSelect}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#0F2942] text-white font-medium'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}

      {user?.role === 'admin' && (
        <div>
          <p className="px-3 mb-2 text-xs font-medium text-slate-400">Administration</p>
          <NavLink
            to="/admin"
            onClick={onSelect}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#0F2942] text-white font-medium'
                  : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Admin Console</span>
          </NavLink>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200">
        <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200">
          <Link to="/" aria-label="WealthWise Home">
            <BrandLogo size="sm" />
          </Link>
        </div>
        <nav aria-label="Workspace navigation" className="flex-1 px-3 py-5 overflow-y-auto">
          {renderNavLinks()}
        </nav>
        <div className="p-4 border-t border-slate-200 space-y-2">
          <Link
            to="/"
            className="block text-xs font-medium text-teal-800 hover:underline"
          >
            ← View Public Home
          </Link>
          <p className="text-xs text-slate-500 leading-relaxed">
            Educational planning workspace. Calculations are illustrative only.
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-[80vw] bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                aria-label="WealthWise Home"
              >
                <BrandLogo size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close sidebar"
                className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 overflow-y-auto">
              {renderNavLinks(() => setDrawerOpen(false))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0 truncate">
              <span className="hidden sm:inline">WealthWise</span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 truncate">{currentLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600">
              <span className="font-medium text-slate-900">{user?.name}</span>
              <span aria-hidden="true">·</span>
              <span>{user?.role === 'admin' ? 'Administrator' : 'Member'}</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

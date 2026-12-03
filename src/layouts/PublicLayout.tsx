import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

export function PublicLayout() {
  const { isAuthenticated, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isLanding = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="whitespace-nowrap shrink-0"
            aria-label="WealthWise Home"
          >
            <BrandLogo />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {isLanding ? (
              <>
                <a
                  href="#benefits"
                  className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0"
                >
                  Benefits
                </a>
                <a
                  href="#how-it-works"
                  className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0"
                >
                  How It Works
                </a>
                <a
                  href="#asset-classes"
                  className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0"
                >
                  Asset Classes
                </a>
              </>
            ) : (
              <>
                <Link
                  to="/"
                  className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0"
                >
                  Home
                </Link>
                <Link
                  to="/login"
                  className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0"
                >
                  Sign In
                </Link>
              </>
            )}
            <Link
              to="/calculators"
              className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0"
            >
              Calculators
            </Link>
            <Link
              to="/learn"
              className="hover:text-[#0F2942] transition-colors whitespace-nowrap shrink-0"
            >
              Learn
            </Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {isAuthenticated ? (
              <Link
                to={user?.role === 'admin' ? '/admin' : '/app/dashboard'}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0"
              >
                Open Workspace
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1 text-sm">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-slate-700 font-medium"
            >
              Home
            </Link>
            <Link
              to="/calculators"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-slate-700 font-medium"
            >
              Calculators
            </Link>
            <Link
              to="/learn"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-slate-700 font-medium"
            >
              Learning Center
            </Link>
            <Link
              to="/register"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-slate-700 font-medium"
            >
              Create Account
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-teal-800 font-medium"
            >
              Sign In or Demo
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-200">
            <div className="md:col-span-5">
              <BrandLogo showTagline />
              <p className="mt-3 text-sm text-slate-600 max-w-sm leading-relaxed">
                Structured personal financial planning, financial health scoring, and deterministic
                asset-class suitability analysis built for educational clarity.
              </p>
            </div>

            <div className="md:col-span-2">
              <p className="text-xs font-semibold text-slate-900">Platform</p>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                <li>
                  <Link to="/calculators" className="hover:text-slate-900">
                    Investment Calculators
                  </Link>
                </li>
                <li>
                  <Link to="/learn" className="hover:text-slate-900">
                    Learning Center
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-slate-900">
                    Create Free Plan
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-slate-900">
                    Demo & Sign In
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <p className="text-xs font-semibold text-slate-900">Company & Legal</p>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                <li>
                  <Link to="/legal#about" className="hover:text-slate-900">
                    About
                  </Link>
                </li>
                <li>
                  <Link to="/legal#contact" className="hover:text-slate-900">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link to="/legal#privacy" className="hover:text-slate-900">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/legal#terms" className="hover:text-slate-900">
                    Terms of Use
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold text-slate-900">Educational Notice</p>
              <p className="mt-3 text-xs text-slate-500 leading-relaxed">
                WealthWise is an educational financial planning demonstration. It is not a
                registered investment advisor and does not guarantee financial returns.{' '}
                <Link to="/legal#disclaimer" className="text-teal-800 hover:underline">
                  Read full disclaimer
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
            <p>Make Smarter Financial Decisions · Illustrative INR planning models</p>
            <p className="whitespace-nowrap">© {new Date().getFullYear()} WealthWise</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

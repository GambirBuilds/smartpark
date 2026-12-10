import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Moon, Sun, X, ArrowRight, MapPin, Mail, Phone, Globe, Share2 } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useSmartPark } from '../../context/SmartParkContext';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { currentUser, pricingSettings } = useSmartPark();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleHowItWorksClick = (e: React.MouseEvent) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      const el = document.getElementById('how-it-works');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#how-it-works');
    }
  };

  const navLinkCls = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
      isActive
        ? 'text-blue-600 dark:text-blue-400 border-blue-600 dark:border-blue-400'
        : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-950 dark:hover:text-white'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {pricingSettings.maintenanceBanner && (
        <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-900 px-4 py-2 text-center text-xs font-medium text-amber-900 dark:text-amber-200">
          Scheduled demonstration maintenance notice: Automated gate calibration active on Level 2 bays tonight 23:00–01:00.
        </div>
      )}

      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="text-xl font-bold tracking-tight text-slate-950 dark:text-white font-display whitespace-nowrap shrink-0"
          >
            SmartPark
          </Link>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            <NavLink to="/" end className={navLinkCls}>
              Home
            </NavLink>
            <NavLink to="/explore" className={navLinkCls}>
              Find Parking
            </NavLink>
            <a
              href="/#how-it-works"
              onClick={handleHowItWorksClick}
              className="text-sm font-medium whitespace-nowrap shrink-0 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors py-1 border-b-2 border-transparent"
            >
              How It Works
            </a>
            <NavLink to="/about" className={navLinkCls}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkCls}>
              Contact
            </NavLink>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="hidden sm:flex items-center gap-3">
              {currentUser ? (
                <Link
                  to={currentUser.role === 'admin' ? '/admin' : '/dashboard'}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {currentUser.role === 'admin' ? 'Admin Console' : 'My Dashboard'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle mobile menu"
              className="lg:hidden p-2.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-4 space-y-2 shadow-lg">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Home
            </NavLink>
            <NavLink
              to="/explore"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Find Parking
            </NavLink>
            <a
              href="/#how-it-works"
              onClick={handleHowItWorksClick}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              How It Works
            </a>
            <NavLink
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Contact
            </NavLink>
            <NavLink
              to="/faq"
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              FAQ
            </NavLink>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
              {currentUser ? (
                <Link
                  to={currentUser.role === 'admin' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg"
                >
                  {currentUser.role === 'admin' ? 'Open Admin Console' : 'Open My Dashboard'}
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center px-4 py-2.5 text-sm font-medium border border-slate-200 dark:border-slate-700 rounded-lg"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div>
              <Link to="/" className="text-xl font-bold text-white font-display tracking-tight">
                SmartPark
              </Link>
              <p className="text-sm text-slate-400 mt-2">Park Smarter. Move Faster.</p>
              <p className="text-xs text-slate-400 mt-4 leading-relaxed">
                Frontend demonstration platform showcasing smart parking discovery, visual slot reservations, and operations management across Kathmandu Valley.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Platform</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/explore" className="text-slate-400 hover:text-white transition-colors">
                    Explore Parking
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="text-slate-400 hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/faq" className="text-slate-400 hover:text-white transition-colors">
                    Frequently Asked Questions
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="text-slate-400 hover:text-white transition-colors">
                    Contact Support
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Workspaces</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/login" className="text-slate-400 hover:text-white transition-colors">
                    Driver & Admin Login
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="text-slate-400 hover:text-white transition-colors">
                    Create Demo Account
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="text-slate-400 hover:text-white transition-colors">
                    Driver Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="text-slate-400 hover:text-white transition-colors">
                    Admin Console
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white mb-4">Contact</h4>
              <ul className="space-y-3 text-sm text-slate-400">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>Durbar Marg, Ward 1, Kathmandu 44600, Nepal</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="tabular-nums">+977 1-4220900</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>hello@smartpark.demo</span>
                </li>
              </ul>
              <div className="flex items-center gap-3 mt-5">
                <Link
                  to="/explore"
                  aria-label="Explore SmartPark coverage"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                >
                  <Globe className="w-4 h-4" />
                </Link>
                <Link
                  to="/contact"
                  aria-label="Share or contact SmartPark"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} SmartPark Mobility Systems. Demonstration Prototype.</p>
            <p>All availability counts, reservations, and metrics are simulated locally in your browser.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useState } from 'react';
import { Download, LogOut, Menu, User, X } from 'lucide-react';
import type { RegisteredUser } from '../data/agencyData';

interface NavbarProps {
  currentUser: RegisteredUser | null;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  onOrderClick: () => void;
  isAppInstalled: boolean;
  onDownloadAppClick: () => void;
}

const NAV_LINKS = [
  { href: '#demos', label: 'Live Demos' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#why-us', label: 'Why Us' },
  { href: '#order', label: 'Book Now' },
];

export function Navbar({
  currentUser,
  onLoginClick,
  onLogoutClick,
  onOrderClick,
  isAppInstalled,
  onDownloadAppClick,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const firstName = currentUser ? currentUser.name.split(' ')[0] : '';

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#06070B]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm"
        >
          VB Studio
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-white after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-gradient-to-r after:from-blue-400 after:to-purple-400 after:transition-transform after:duration-200 hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Auth + glowing Download App + Order action */}
        <div className="flex items-center gap-2 shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={onLogoutClick}
              title={`Signed in as ${currentUser.email} — Click to sign out`}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <User className="h-3.5 w-3.5 text-blue-400" />
              <span className="max-w-[84px] truncate">{firstName}</span>
              <LogOut className="h-3 w-3 text-slate-400" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onLoginClick}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-blue-400/50 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Login
            </button>
          )}

          {!isAppInstalled && (
            <button
              type="button"
              onClick={onDownloadAppClick}
              className="btn-neon inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06070B]"
            >
              <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Download VB Studio App</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOrderClick}
            className="hidden md:inline-flex items-center rounded-lg border border-blue-500/40 bg-blue-500/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-blue-200 transition-colors hover:bg-blue-500/20 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Order Now
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-200 lg:hidden hover:bg-white/5"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#0A0D14] px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col divide-y divide-white/[0.06]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-sm font-medium text-slate-200 transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <div className="flex flex-col gap-2 pt-3">
              <button
                type="button"
                onClick={() => {
                  onOrderClick();
                  setMobileMenuOpen(false);
                }}
                className="w-full rounded-lg border border-blue-500/40 bg-blue-500/15 px-4 py-2.5 text-sm font-semibold text-blue-100 hover:bg-blue-500/25"
              >
                Order on Telegram
              </button>
              {currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    onLogoutClick();
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
                >
                  <LogOut className="h-4 w-4 text-slate-400" />
                  Sign Out ({firstName})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onLoginClick();
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
                >
                  <User className="h-4 w-4 text-blue-400" />
                  Client Login / Sign Up
                </button>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

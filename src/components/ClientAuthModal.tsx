import { useEffect, useState } from 'react';
import { Check, ShieldCheck, X } from 'lucide-react';

interface ClientAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSignIn: (profile: { name: string; email: string; provider: 'Email' | 'Google' }) => void;
}

const SIMULATED_GOOGLE_ACCOUNTS = [
  { name: 'Aarav Patel', email: 'aarav.patel@gmail.com' },
  { name: 'Priya Verma', email: 'priya.verma@gmail.com' },
];

export function ClientAuthModal({ isOpen, onClose, onSignIn }: ClientAuthModalProps) {
  const [mode, setMode] = useState<'form' | 'google'>('form');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setMode('form');
    setError('');
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validateAndSubmit = (
    rawName: string,
    rawEmail: string,
    provider: 'Email' | 'Google',
  ) => {
    const cleanName = rawName.trim();
    const cleanEmail = rawEmail.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    onSignIn({ name: cleanName, email: cleanEmail, provider });
    setName('');
    setEmail('');
    onClose();
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    validateAndSubmit(name, email, 'Email');
  };

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Client Login and Sign Up"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-modal-panel relative w-full max-w-md rounded-2xl border border-white/15 bg-[#0D1018] p-6 sm:p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login dialog"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {mode === 'form' ? (
          <>
            <p className="text-xs font-medium text-blue-400">Passwordless Sign In</p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-white">
              Client Login / Sign Up
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Sign in quickly with just your name and email. No password is ever
              requested or stored.
            </p>

            {/* Simulated Google Sign-In button */}
            <button
              type="button"
              onClick={() => {
                setError('');
                setMode('google');
              }}
              className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-white text-sm font-semibold text-slate-900 px-4 py-2.5 transition-colors hover:bg-slate-100 cursor-pointer"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Continue with Google
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
              <span className="h-px flex-1 bg-white/10" />
              <span>or use email</span>
              <span className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="auth-client-name"
                  className="block text-xs font-medium text-slate-300"
                >
                  Full Name
                </label>
                <input
                  id="auth-client-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rohan Sharma"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-client-email"
                  className="block text-xs font-medium text-slate-300"
                >
                  Email Address
                </label>
                <input
                  id="auth-client-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-200"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn-neon w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Sign In Securely
              </button>
            </form>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
              Zero passwords stored · Instant access
            </p>
          </>
        ) : (
          <>
            <p className="text-xs font-medium text-blue-400">Simulated Google Sign-In</p>
            <h2 className="mt-1.5 font-display text-xl font-semibold text-white">
              Choose a Google Account
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Select a demo account below or enter your own Google name &amp; email.
            </p>

            <div className="mt-4 space-y-2">
              {SIMULATED_GOOGLE_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  onClick={() => validateAndSubmit(acct.name, acct.email, 'Google')}
                  className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#07090F] px-4 py-3 text-left transition-colors hover:border-blue-500/40 hover:bg-white/[0.04] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-xs font-semibold text-white">
                      {acct.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-white">
                        {acct.name}
                      </div>
                      <div className="truncate text-xs text-slate-400">{acct.email}</div>
                    </div>
                  </div>
                  <Check className="h-4 w-4 shrink-0 text-slate-500" />
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                validateAndSubmit(name, email, 'Google');
              }}
              noValidate
              className="mt-5 space-y-3 border-t border-white/10 pt-4"
            >
              <p className="text-xs font-medium text-slate-300">
                Or continue with your own Google email
              </p>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
              />
              {error && (
                <p role="alert" className="text-xs text-red-300">
                  {error}
                </p>
              )}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="btn-neon flex-1 rounded-lg px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Continue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('form');
                    setError('');
                  }}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 cursor-pointer"
                >
                  Back
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

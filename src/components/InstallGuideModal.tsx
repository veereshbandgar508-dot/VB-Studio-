import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Monitor,
  Share,
  Smartphone,
  SquarePlus,
  X,
} from 'lucide-react';

interface InstallGuideModalProps {
  isOpen: boolean;
  isIOS: boolean;
  onClose: () => void;
}

export function InstallGuideModal({
  isOpen,
  isIOS,
  onClose,
}: InstallGuideModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);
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

  const appUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(appUrl);
      } else {
        const input = document.createElement('input');
        input.value = appUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Install VB Studio App Guide"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-modal-panel relative w-full max-w-md rounded-2xl border border-blue-500/35 bg-[#0D1018] p-6 sm:p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close install guide"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3.5">
          <img
            src="/icon.svg"
            alt="VB Studio icon"
            className="h-12 w-12 shrink-0 rounded-xl border border-white/10"
          />
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight text-white">
              Install VB Studio App
            </h3>
            <p className="text-xs text-slate-400">
              Fast, fullscreen app icon on your home screen
            </p>
          </div>
        </div>

        {/* Step-by-step install guide */}
        <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-[#07090F] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-300">
            {isIOS ? (
              <>
                <Smartphone className="h-3.5 w-3.5" />
                <span>On iPhone / iPad (Safari)</span>
              </>
            ) : (
              <>
                <Monitor className="h-3.5 w-3.5" />
                <span>Quick Install Guide</span>
              </>
            )}
          </div>

          <ol className="space-y-3 text-sm text-slate-200">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-500/20 font-mono text-xs text-blue-300">
                1
              </span>
              <span className="leading-snug">
                Tap the{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <Share className="inline h-3.5 w-3.5 text-blue-400" />
                  Share
                </span>{' '}
                button {isIOS ? 'at the bottom of Safari' : 'or browser menu (⋮)'}.
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-purple-500/20 font-mono text-xs text-purple-300">
                2
              </span>
              <span className="leading-snug">
                Choose{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <SquarePlus className="inline h-3.5 w-3.5 text-purple-400" />
                  Add to Home Screen
                </span>{' '}
                or{' '}
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <Download className="inline h-3.5 w-3.5 text-blue-400" />
                  Install App
                </span>
                .
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-500/20 font-mono text-xs text-blue-300">
                3
              </span>
              <span className="leading-snug">
                Tap <strong className="text-white">Add / Install</strong> to launch{' '}
                <strong className="text-white">VB Studio</strong> like a native app.
              </span>
            </li>
          </ol>
        </div>

        {/* Copy App Link button */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={handleCopyLink}
            className="btn-neon inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Link Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy App Link
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/15 px-4 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

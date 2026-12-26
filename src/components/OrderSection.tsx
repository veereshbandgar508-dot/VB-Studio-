import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Send, ShieldCheck, X } from 'lucide-react';
import {
  buildTelegramChatUrl,
  formatINR,
  normalizeTelegramUsername,
  sendTelegramBotMessage,
  type ClientOrder,
  type PricingPackage,
  type RegisteredUser,
  type TelegramSendResult,
} from '../data/agencyData';

interface OrderSectionProps {
  packages: PricingPackage[];
  selectedPackageId: string;
  onPackageChange: (packageId: string) => void;
  telegramUrl: string;
  telegramBotToken: string;
  telegramAdminChatId: string;
  currentUser: RegisteredUser | null;
  onCreateOrder: (order: ClientOrder) => void;
}

export function OrderSection({
  packages,
  selectedPackageId,
  onPackageChange,
  telegramUrl,
  telegramBotToken,
  telegramAdminChatId,
  currentUser,
  onCreateOrder,
}: OrderSectionProps) {
  const [name, setName] = useState(currentUser?.name ?? '');
  const [telegramUsername, setTelegramUsername] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [popupState, setPopupState] = useState<{
    order: ClientOrder;
    telegramChatUrl: string;
    notifyResult: TelegramSendResult;
  } | null>(null);
  const autoLaunchRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (currentUser && !name.trim()) {
      setName(currentUser.name);
    }
  }, [currentUser, name]);

  useEffect(() => {
    if (!popupState) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPopupState(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleEsc);
    };
  }, [popupState]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    const normalizedHandle = normalizeTelegramUsername(telegramUsername);
    const handleBody = normalizedHandle.replace(/^@/, '');

    if (cleanName.length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,64}$/.test(handleBody)) {
      setError('Please enter a valid Telegram username (e.g. @username).');
      return;
    }

    const pkg = packages.find((p) => p.id === selectedPackageId) ?? packages[0];
    if (!pkg) return;

    const newOrder: ClientOrder = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}`,
      name: cleanName,
      email: currentUser?.email,
      telegramUsername: normalizedHandle,
      packageId: pkg.id,
      packageName: pkg.name,
      packagePrice: pkg.numericPrice,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    setError('');
    setIsSubmitting(true);
    onCreateOrder(newOrder);

    const botText = [
      'New Website Order Received!',
      `Order ID: ${newOrder.id}`,
      `Client: ${newOrder.name}`,
      ...(newOrder.email ? [`Email: ${newOrder.email}`] : []),
      `Telegram: ${newOrder.telegramUsername}`,
      `Package: ${newOrder.packageName}`,
      `Price: ${formatINR(newOrder.packagePrice)}`,
      `Time: ${new Date(newOrder.createdAt).toLocaleString('en-IN')}`,
    ].join('\n');

    const notifyResult = await sendTelegramBotMessage(
      telegramBotToken,
      telegramAdminChatId,
      botText,
    );

    const prefilledChatUrl = buildTelegramChatUrl(telegramUrl, {
      name: newOrder.name,
      telegramUsername: newOrder.telegramUsername,
      packageName: newOrder.packageName,
      packagePrice: newOrder.packagePrice,
    });

    setIsSubmitting(false);
    setPopupState({
      order: newOrder,
      telegramChatUrl: prefilledChatUrl,
      notifyResult,
    });
    setName(currentUser?.name ?? '');
    setTelegramUsername('');

    window.setTimeout(() => {
      autoLaunchRef.current?.click();
    }, 100);
  };

  return (
    <section
      id="order"
      className="scroll-mt-20 border-t border-white/[0.07] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left editorial column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-sm font-medium text-blue-400">
                Direct Order &amp; Instant Telegram Chat
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                Apni Website Aaj Hi Start Karein
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Enter your name, Telegram username, and preferred package. Submitting
                notifies Veeresh Bandgar instantly and opens your Telegram chat with the
                order details pre-filled.
              </p>
            </div>

            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <span className="text-slate-400">Privacy First</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-white">
                  <ShieldCheck className="h-4 w-4 text-blue-400" />
                  No Passwords · Telegram Only
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <span className="text-slate-400">Delivery Window</span>
                <span className="font-medium text-white">2 Days from final brief</span>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3.5">
                <span className="text-slate-400">Direct Chat</span>
                <a
                  href={telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-blue-300 transition-colors hover:text-blue-200"
                >
                  Open Telegram
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right order form card */}
          <div className="lg:col-span-7">
            <div className="card-hairline rounded-2xl p-6 sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <label
                    htmlFor="client-name"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Your Name
                  </label>
                  <input
                    id="client-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Sharma"
                    className="mt-2 w-full rounded-lg border border-white/15 bg-[#07090F] px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="telegram-username"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Telegram Username
                  </label>
                  <input
                    id="telegram-username"
                    name="telegramUsername"
                    type="text"
                    required
                    value={telegramUsername}
                    onChange={(e) => setTelegramUsername(e.target.value)}
                    placeholder="@username"
                    className="mt-2 w-full rounded-lg border border-white/15 bg-[#07090F] px-4 py-3 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="website-package"
                    className="block text-sm font-medium text-slate-200"
                  >
                    Select Website Package
                  </label>
                  <select
                    id="website-package"
                    name="package"
                    value={selectedPackageId}
                    onChange={(e) => onPackageChange(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-[#07090F] px-4 py-3 text-sm text-white transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                  >
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} — {formatINR(pkg.numericPrice)}
                      </option>
                    ))}
                  </select>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-500/35 bg-red-500/10 px-4 py-2.5 text-sm text-red-200"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-neon flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold text-white cursor-pointer disabled:opacity-70 disabled:cursor-wait"
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting
                    ? 'Sending Order Notification...'
                    : 'Submit Order & Open Telegram Chat'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Success Popup Modal */}
      {popupState && (
        <div
          className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Order submitted successfully"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setPopupState(null);
            }
          }}
        >
          <div className="animate-modal-panel relative w-full max-w-md rounded-2xl border border-blue-500/35 bg-[#0D1018] p-6 sm:p-7 shadow-2xl">
            <button
              type="button"
              onClick={() => setPopupState(null)}
              aria-label="Close confirmation popup"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-blue-500/35 bg-blue-500/15 text-blue-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight text-white">
              Order Received!
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Thank you,{' '}
              <span className="font-medium text-white">{popupState.order.name}</span>.
              Your order has been saved and pre-filled for Telegram chat.
            </p>

            {popupState.notifyResult.sent && (
              <p className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                Instant Telegram bot notification delivered to Veeresh Bandgar.
              </p>
            )}
            {!popupState.notifyResult.sent && popupState.notifyResult.error && (
              <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                {popupState.notifyResult.error}
              </p>
            )}

            <div className="mt-5 space-y-2 rounded-xl border border-white/10 bg-[#07090F] p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Telegram ID</span>
                <span className="font-mono text-xs text-blue-300">
                  {popupState.order.telegramUsername}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">Package</span>
                <span className="text-right font-medium text-white">
                  {popupState.order.packageName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] pt-2">
                <span className="text-slate-400">Price</span>
                <span className="font-mono font-semibold tabular-nums text-white">
                  {formatINR(popupState.order.packagePrice)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <a
                ref={autoLaunchRef}
                href={popupState.telegramChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-neon inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0"
              >
                <Send className="h-4 w-4" />
                Open Telegram Chat
              </a>
              <button
                type="button"
                onClick={() => setPopupState(null)}
                className="rounded-lg border border-white/15 px-4 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-white/5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

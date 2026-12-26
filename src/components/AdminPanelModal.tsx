import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  ADMIN_PIN,
  DEFAULT_SITE_CONFIG,
  formatINR,
  getTelegramProfileUrl,
  sanitizeHttpUrl,
  sanitizeImageSrc,
  sanitizeTelegramUrl,
  sendTelegramBotMessage,
  type ClientOrder,
  type DemoProject,
  type OrderStatus,
  type PricingPackage,
  type RegisteredUser,
  type SiteConfig,
} from '../data/agencyData';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: ClientOrder[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  users: RegisteredUser[];
  onDeleteUser: (userId: string) => void;
  siteConfig: SiteConfig;
  onSaveSiteConfig: (config: SiteConfig) => void;
}

type AdminTab = 'orders' | 'services' | 'users' | 'settings';

const STATUS_OPTIONS: OrderStatus[] = ['Pending', 'In Progress', 'Completed'];

function statusColorClass(status: OrderStatus): string {
  switch (status) {
    case 'Pending':
      return 'border-amber-500/35 bg-amber-500/10 text-amber-200';
    case 'In Progress':
      return 'border-blue-500/35 bg-blue-500/10 text-blue-200';
    case 'Completed':
      return 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200';
  }
}

export function AdminPanelModal({
  isOpen,
  onClose,
  orders,
  onUpdateOrderStatus,
  onDeleteOrder,
  users,
  onDeleteUser,
  siteConfig,
  onSaveSiteConfig,
}: AdminPanelModalProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [tab, setTab] = useState<AdminTab>('orders');

  // Settings form state
  const [draftTelegramUrl, setDraftTelegramUrl] = useState(siteConfig.telegramUrl);
  const [draftBotToken, setDraftBotToken] = useState(siteConfig.telegramBotToken);
  const [draftChatId, setDraftChatId] = useState(siteConfig.telegramAdminChatId);
  const [showBotToken, setShowBotToken] = useState(false);
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [testAlertStatus, setTestAlertStatus] = useState<{
    type: 'idle' | 'sending' | 'ok' | 'error';
    message?: string;
  }>({ type: 'idle' });

  // Add new package/project state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubtitle, setNewSubtitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newPreviewUrl, setNewPreviewUrl] = useState('');
  const [addError, setAddError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setDraftTelegramUrl(siteConfig.telegramUrl);
    setDraftBotToken(siteConfig.telegramBotToken);
    setDraftChatId(siteConfig.telegramAdminChatId);
    const map: Record<string, string> = {};
    for (const pkg of siteConfig.packages) {
      map[pkg.id] = String(pkg.numericPrice);
    }
    setDraftPrices(map);
    setSettingsSaved(false);
    setTestAlertStatus({ type: 'idle' });
  }, [isOpen, siteConfig]);

  useEffect(() => {
    if (!isOpen) return;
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

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setAuthenticated(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect PIN. Please try again.');
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setPinInput('');
    setPinError('');
    setTab('orders');
    setShowAddForm(false);
  };

  const handleImageFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAddError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setAddError('Please upload an image under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewImage(reader.result);
        setAddError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddNewService = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanTitle = newTitle.trim();
    const cleanDesc = newDescription.trim();
    const numericPrice = Number(newPrice);

    if (cleanTitle.length < 3) {
      setAddError('Please enter a service / project title.');
      return;
    }
    if (cleanDesc.length < 10) {
      setAddError('Please write a short description (at least 10 characters).');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0 || newPrice.trim() === '') {
      setAddError('Please enter a valid price in INR.');
      return;
    }

    const id = `custom-${Date.now().toString(36)}`;
    const safeImage =
      sanitizeImageSrc(newImage) || '/src/assets/images/hero_agency_showcase_1798297409911.jpg';
    const safePreviewUrl = sanitizeHttpUrl(newPreviewUrl);
    let previewDomain = 'preview-demo.in';
    if (safePreviewUrl) {
      try {
        previewDomain = new URL(safePreviewUrl).hostname;
      } catch {
        previewDomain = 'preview-demo.in';
      }
    }

    const newPackage: PricingPackage = {
      id,
      name: cleanTitle,
      numericPrice: Math.round(numericPrice),
      delivery: '2-Day Delivery',
      summary: cleanDesc,
      isCustom: true,
      features: [
        'Modern Mobile-Friendly Design',
        'Telegram Order Integration',
        safePreviewUrl ? 'Live Demo Link Included' : 'Custom Setup & Support',
        'Fast Delivery',
      ],
      demoUrl: safePreviewUrl || undefined,
      demoImage: safeImage,
    };

    const newDemo: DemoProject = {
      id: `demo-${id}`,
      title: cleanTitle,
      subtitle: newSubtitle.trim() || 'Custom Website Package',
      categoryLine: `Custom Service · ${formatINR(Math.round(numericPrice))}`,
      description: cleanDesc,
      image: safeImage,
      imageAlt: cleanTitle,
      highlights: [
        'Mobile-first modern design',
        'Direct Telegram integration',
        `Starting at ${formatINR(Math.round(numericPrice))}`,
      ],
      recommendedPackageId: id,
      previewDomain,
      externalPreviewUrl: safePreviewUrl || undefined,
      priceOverride: Math.round(numericPrice),
      isCustom: true,
    };

    onSaveSiteConfig({
      ...siteConfig,
      packages: [...siteConfig.packages, newPackage],
      customDemos: [newDemo, ...siteConfig.customDemos],
    });

    setNewTitle('');
    setNewSubtitle('');
    setNewDescription('');
    setNewPrice('');
    setNewImage('');
    setNewPreviewUrl('');
    setAddError('');
    setShowAddForm(false);
  };

  const handleDeleteCustomService = (pkgId: string) => {
    onSaveSiteConfig({
      ...siteConfig,
      packages: siteConfig.packages.filter((p) => p.id !== pkgId),
      customDemos: siteConfig.customDemos.filter((d) => d.recommendedPackageId !== pkgId),
    });
  };

  const handleSaveSettings = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanedUrl = sanitizeTelegramUrl(draftTelegramUrl);
    const updatedPackages = siteConfig.packages.map((pkg) => {
      const parsed = Number(draftPrices[pkg.id]);
      const validPrice =
        Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : pkg.numericPrice;
      return { ...pkg, numericPrice: validPrice };
    });

    onSaveSiteConfig({
      ...siteConfig,
      telegramUrl: cleanedUrl,
      telegramBotToken: draftBotToken.trim(),
      telegramAdminChatId: draftChatId.trim(),
      packages: updatedPackages,
    });
    setDraftTelegramUrl(cleanedUrl);
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2600);
  };

  const handleTestTelegramNotification = async () => {
    setTestAlertStatus({ type: 'sending' });
    const result = await sendTelegramBotMessage(
      draftBotToken,
      draftChatId,
      'Test Notification: Veeresh Bandgar Admin Dashboard is connected to Telegram Bot alerts!',
    );
    if (result.sent) {
      setTestAlertStatus({
        type: 'ok',
        message: 'Test alert sent to your Telegram chat!',
      });
    } else if (result.skipped) {
      setTestAlertStatus({
        type: 'error',
        message: 'Please paste both Bot Token and Admin Chat ID first.',
      });
    } else {
      setTestAlertStatus({
        type: 'error',
        message: result.error || 'Could not send test message.',
      });
    }
  };

  const handleResetDefaults = () => {
    onSaveSiteConfig(DEFAULT_SITE_CONFIG);
    setDraftTelegramUrl(DEFAULT_SITE_CONFIG.telegramUrl);
    setDraftBotToken('');
    setDraftChatId('');
    const map: Record<string, string> = {};
    for (const pkg of DEFAULT_SITE_CONFIG.packages) {
      map[pkg.id] = String(pkg.numericPrice);
    }
    setDraftPrices(map);
    setSettingsSaved(true);
    setTestAlertStatus({ type: 'idle' });
    window.setTimeout(() => setSettingsSaved(false), 2600);
  };

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const inProgressCount = orders.filter((o) => o.status === 'In Progress').length;
  const completedCount = orders.filter((o) => o.status === 'Completed').length;
  const activeUsersCount = users.filter((u) => u.isActive).length;
  const customPackages = siteConfig.packages.filter((p) => p.isCustom);

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Panel"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {!authenticated ? (
        <div className="animate-modal-panel relative w-full max-w-sm rounded-2xl border border-white/15 bg-[#0D1018] p-6 sm:p-7 shadow-2xl">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin login"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-purple-500/35 bg-purple-500/15 text-purple-300">
            <Lock className="h-5 w-5" />
          </div>

          <h2 className="mt-4 font-display text-xl font-semibold text-white">
            Admin Login
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Enter your admin PIN to manage orders, services, users, and Telegram Bot
            settings.
          </p>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-pin-input"
                className="block text-xs font-medium text-slate-300"
              >
                Admin PIN / Password
              </label>
              <input
                id="admin-pin-input"
                type="password"
                autoFocus
                required
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError('');
                }}
                placeholder="Enter PIN"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
              />
            </div>

            {pinError && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-200"
              >
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="btn-neon w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Unlock Dashboard
            </button>
          </form>
        </div>
      ) : (
        <div className="animate-modal-panel flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0E16] shadow-2xl">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D1018] px-5 py-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-white">
                VB Studio — Admin Panel
              </h2>
              <p className="text-xs text-slate-400">
                Manage client orders, custom packages/demos, user analytics, and Telegram
                Bot notifications.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTab('services');
                  setShowAddForm(true);
                }}
                className="btn-neon inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Package / Project
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/5 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Lock
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin dashboard"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Navigation tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#090B11] px-5 py-3">
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-white/5 p-1">
              {(
                [
                  { id: 'orders', label: `Orders (${orders.length})` },
                  { id: 'services', label: `Services & Demos (${siteConfig.packages.length})` },
                  { id: 'users', label: `Users & Analytics (${users.length})` },
                  { id: 'settings', label: 'Bot & Settings' },
                ] as { id: AdminTab; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    tab === item.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab === 'orders' && (
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 tabular-nums">
                <span>Pending: {pendingCount}</span>
                <span>In Progress: {inProgressCount}</span>
                <span>Completed: {completedCount}</span>
              </div>
            )}
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5">
            {/* TAB 1: ORDERS */}
            {tab === 'orders' &&
              (orders.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 bg-[#0D1018] p-10 text-center">
                  <p className="font-display text-base font-semibold text-white">
                    No Client Orders Yet
                  </p>
                  <p className="mt-1.5 text-sm text-slate-400">
                    New orders submitted from the website order form will appear here
                    automatically.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const formattedDate = (() => {
                      try {
                        return new Date(order.createdAt).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                      } catch {
                        return '';
                      }
                    })();

                    return (
                      <div
                        key={order.id}
                        className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#0D1018] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-semibold text-white">
                              {order.name}
                            </h3>
                            <span className="font-mono text-xs text-slate-500">
                              {order.id}
                            </span>
                            {formattedDate && (
                              <span className="text-xs text-slate-500">
                                · {formattedDate}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                            <a
                              href={getTelegramProfileUrl(order.telegramUsername)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-blue-300 hover:underline"
                            >
                              {order.telegramUsername}
                              <ArrowUpRight className="h-3 w-3" />
                            </a>
                            {order.email && (
                              <span className="text-slate-400">{order.email}</span>
                            )}
                            <span>
                              {order.packageName} ·{' '}
                              <strong className="font-mono tabular-nums text-white">
                                {formatINR(order.packagePrice)}
                              </strong>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <select
                            aria-label={`Order status for ${order.name}`}
                            value={order.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(
                                order.id,
                                e.target.value as OrderStatus,
                              )
                            }
                            className={`rounded-lg border px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${statusColorClass(
                              order.status,
                            )}`}
                          >
                            {STATUS_OPTIONS.map((status) => (
                              <option
                                key={status}
                                value={status}
                                className="bg-[#0D1018] text-white"
                              >
                                {status}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => onDeleteOrder(order.id)}
                            aria-label={`Delete order from ${order.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}

            {/* TAB 2: SERVICES & DEMOS (+ ADD NEW) */}
            {tab === 'services' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      Website Services &amp; Demo Showcase
                    </h3>
                    <p className="text-xs text-slate-400">
                      New items added here immediately appear on the Live Demo Showcase,
                      Pricing Packages, and Order Form.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm((prev) => !prev);
                      setAddError('');
                    }}
                    className="btn-neon inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {showAddForm ? (
                      <>
                        <X className="h-3.5 w-3.5" />
                        Close Form
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        Add New Package / Project
                      </>
                    )}
                  </button>
                </div>

                {showAddForm && (
                  <form
                    onSubmit={handleAddNewService}
                    className="rounded-xl border border-blue-500/35 bg-[#0D1018] p-5 space-y-4"
                  >
                    <h4 className="font-display text-sm font-semibold text-white">
                      Create New Website Service &amp; Demo Card
                    </h4>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="new-service-title"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Title
                        </label>
                        <input
                          id="new-service-title"
                          type="text"
                          required
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="e.g. E-Commerce Store Website"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-service-price"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Price (INR ₹)
                        </label>
                        <input
                          id="new-service-price"
                          type="number"
                          min={0}
                          required
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          placeholder="e.g. 6999"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2 font-mono text-sm tabular-nums text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="new-service-subtitle"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Short Category / Subtitle{' '}
                          <span className="text-slate-500">(optional)</span>
                        </label>
                        <input
                          id="new-service-subtitle"
                          type="text"
                          value={newSubtitle}
                          onChange={(e) => setNewSubtitle(e.target.value)}
                          placeholder="e.g. Fashion, Electronics, Digital Shop"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="new-preview-url"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Demo Preview Link{' '}
                          <span className="text-slate-500">(optional)</span>
                        </label>
                        <input
                          id="new-preview-url"
                          type="text"
                          value={newPreviewUrl}
                          onChange={(e) => setNewPreviewUrl(e.target.value)}
                          placeholder="https://your-demo-site.com"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2 font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="new-service-desc"
                        className="block text-xs font-medium text-slate-300"
                      >
                        Description
                      </label>
                      <textarea
                        id="new-service-desc"
                        rows={2}
                        required
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder="Describe what is included in this website service..."
                        className="mt-1.5 w-full resize-none rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="new-image-url"
                          className="block text-xs font-medium text-slate-300"
                        >
                          Demo Image URL{' '}
                          <span className="text-slate-500">(optional)</span>
                        </label>
                        <input
                          id="new-image-url"
                          type="text"
                          value={newImage.startsWith('data:') ? '' : newImage}
                          onChange={(e) => setNewImage(e.target.value)}
                          placeholder="https://... or upload a file →"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                        />
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-slate-300">
                          Or Upload Preview Image{' '}
                          <span className="text-slate-500">(max 2 MB)</span>
                        </span>
                        <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-white/20 bg-[#07090F] px-3.5 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-blue-400/50 hover:text-white">
                          <Upload className="h-3.5 w-3.5 text-blue-400" />
                          <span>
                            {newImage.startsWith('data:')
                              ? 'Image uploaded (ready)'
                              : 'Choose Image File'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageFileUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    {addError && (
                      <p
                        role="alert"
                        className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-200"
                      >
                        {addError}
                      </p>
                    )}

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        type="submit"
                        className="btn-neon inline-flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Publish to Website
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddForm(false);
                          setAddError('');
                        }}
                        className="rounded-lg border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/5 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  <p className="text-xs font-medium text-slate-400">
                    Custom Added Packages ({customPackages.length})
                  </p>
                  {customPackages.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/15 bg-[#0D1018] p-6 text-center text-sm text-slate-400">
                      No custom packages yet. Click &ldquo;Add New Package / Project&rdquo;
                      above to publish one live on your website.
                    </div>
                  ) : (
                    customPackages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0D1018] p-4"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          {pkg.demoImage && (
                            <img
                              src={pkg.demoImage}
                              alt={pkg.name}
                              referrerPolicy="no-referrer"
                              className="h-12 w-16 shrink-0 rounded-lg border border-white/10 object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="truncate font-display text-sm font-semibold text-white">
                              {pkg.name}
                            </div>
                            <div className="truncate text-xs text-slate-400">
                              {pkg.summary}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono text-sm font-semibold tabular-nums text-blue-300">
                            {formatINR(pkg.numericPrice)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteCustomService(pkg.id)}
                            aria-label={`Delete ${pkg.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-slate-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: USERS & ANALYTICS */}
            {tab === 'users' && (
              <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-[#0D1018] p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-400">
                        Total Registered Users
                      </span>
                      <Users className="h-4 w-4 text-blue-400" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-bold tabular-nums text-white">
                      {users.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Passwordless accounts saved locally
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0D1018] p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-400">
                        Currently Active Users
                      </span>
                      <Users className="h-4 w-4 text-purple-400" />
                    </div>
                    <p className="mt-2 font-display text-3xl font-bold tabular-nums text-white">
                      {activeUsersCount}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Active signed-in client sessions
                    </p>
                  </div>
                </div>

                {users.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/15 bg-[#0D1018] p-10 text-center">
                    <p className="font-display text-base font-semibold text-white">
                      No Registered Users Yet
                    </p>
                    <p className="mt-1.5 text-sm text-slate-400">
                      When clients sign in using Email or simulated Google Sign-In, their
                      name, email, and last active time will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0D1018]">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="border-b border-white/10 bg-[#090B11] text-xs font-medium text-slate-400">
                        <tr>
                          <th className="px-4 py-3">Name</th>
                          <th className="px-4 py-3">Email ID</th>
                          <th className="px-4 py-3">Method</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Last Active Time</th>
                          <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {users.map((user) => {
                          const lastActiveLabel = (() => {
                            try {
                              return new Date(user.lastActiveAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              });
                            } catch {
                              return '';
                            }
                          })();

                          return (
                            <tr key={user.id} className="hover:bg-white/[0.02]">
                              <td className="px-4 py-3 font-medium text-white">
                                {user.name}
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-slate-300">
                                {user.email}
                              </td>
                              <td className="px-4 py-3 text-xs text-slate-300">
                                {user.provider}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                <span
                                  className={
                                    user.isActive
                                      ? 'font-medium text-emerald-300'
                                      : 'text-slate-400'
                                  }
                                >
                                  {user.isActive ? 'Active' : 'Offline'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-xs tabular-nums text-slate-300">
                                {lastActiveLabel}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => onDeleteUser(user.id)}
                                  aria-label={`Remove user ${user.name}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/10 text-slate-400 transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: BOT & SETTINGS */}
            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="max-w-2xl space-y-6">
                <div>
                  <label
                    htmlFor="admin-telegram-url"
                    className="block text-sm font-medium text-white"
                  >
                    Telegram Chat Link
                  </label>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Used on the Hero button, Order popup, and Footer link across the site.
                  </p>
                  <input
                    id="admin-telegram-url"
                    type="text"
                    required
                    value={draftTelegramUrl}
                    onChange={(e) => {
                      setDraftTelegramUrl(e.target.value);
                      setSettingsSaved(false);
                    }}
                    placeholder="https://t.me/your_username"
                    className="mt-2 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                  />
                </div>

                {/* Telegram Bot API notification fields */}
                <div className="space-y-4 rounded-xl border border-white/10 bg-[#0D1018] p-5">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-white">
                      Instant Telegram Order Notifications (Bot API)
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Paste your Bot Token from @BotFather and your numeric Admin Chat ID
                      to receive an instant Telegram message whenever a client submits an
                      order.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-bot-token"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Telegram Bot Token
                    </label>
                    <div className="relative mt-1.5">
                      <input
                        id="admin-bot-token"
                        type={showBotToken ? 'text' : 'password'}
                        value={draftBotToken}
                        onChange={(e) => {
                          setDraftBotToken(e.target.value);
                          setSettingsSaved(false);
                        }}
                        placeholder="123456789:AAH..."
                        className="w-full rounded-lg border border-white/15 bg-[#07090F] pl-3.5 pr-10 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowBotToken((prev) => !prev)}
                        aria-label={showBotToken ? 'Hide Bot Token' : 'Show Bot Token'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        {showBotToken ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-chat-id"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Admin Chat ID
                    </label>
                    <input
                      id="admin-chat-id"
                      type="text"
                      value={draftChatId}
                      onChange={(e) => {
                        setDraftChatId(e.target.value);
                        setSettingsSaved(false);
                      }}
                      placeholder="e.g. 987654321 or -1001234567890"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#07090F] px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleTestTelegramNotification}
                      disabled={testAlertStatus.type === 'sending'}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/15 px-3.5 py-2 text-xs font-semibold text-blue-200 transition-colors hover:bg-blue-500/25 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {testAlertStatus.type === 'sending'
                        ? 'Sending...'
                        : 'Send Test Notification'}
                    </button>
                    {testAlertStatus.type === 'ok' && (
                      <span className="text-xs text-emerald-300">
                        {testAlertStatus.message}
                      </span>
                    )}
                    {testAlertStatus.type === 'error' && (
                      <span className="text-xs text-amber-200">
                        {testAlertStatus.message}
                      </span>
                    )}
                  </div>
                </div>

                {/* Package pricing */}
                <div className="space-y-3 border-t border-white/10 pt-5">
                  <h3 className="font-display text-sm font-semibold text-white">
                    Package Prices (INR ₹)
                  </h3>
                  {siteConfig.packages.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0D1018] px-4 py-3"
                    >
                      <label
                        htmlFor={`price-${pkg.id}`}
                        className="text-sm text-slate-200"
                      >
                        {pkg.name}
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm text-slate-400">₹</span>
                        <input
                          id={`price-${pkg.id}`}
                          type="number"
                          min={0}
                          step={1}
                          required
                          value={draftPrices[pkg.id] ?? ''}
                          onChange={(e) => {
                            setDraftPrices((prev) => ({
                              ...prev,
                              [pkg.id]: e.target.value,
                            }));
                            setSettingsSaved(false);
                          }}
                          className="w-28 rounded-lg border border-white/15 bg-[#07090F] px-3 py-1.5 text-right font-mono text-sm tabular-nums text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/25"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="btn-neon inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    {settingsSaved ? (
                      <>
                        <Check className="h-4 w-4" />
                        Saved Changes
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Settings
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDefaults}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/5 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Defaults
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

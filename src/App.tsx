import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Download,
  Eye,
  Globe,
  Lock,
  Send,
  SlidersHorizontal,
  Smartphone,
  Zap,
} from 'lucide-react';
import {
  DEMO_PROJECTS,
  formatINR,
  HERO_IMAGE,
  loadCurrentUser,
  loadOrders,
  loadSiteConfig,
  loadUsers,
  saveCurrentUser,
  saveOrders,
  saveSiteConfig,
  saveUsers,
  TRUST_BADGES,
  type ClientOrder,
  type DemoProject,
  type OrderStatus,
  type RegisteredUser,
  type SiteConfig,
  type TrustBadge,
} from './data/agencyData';
import { Navbar } from './components/Navbar';
import { LivePreviewModal } from './components/LivePreviewModal';
import { OrderSection } from './components/OrderSection';
import { AdminPanelModal } from './components/AdminPanelModal';
import { ClientAuthModal } from './components/ClientAuthModal';
import { InstallGuideModal } from './components/InstallGuideModal';
import { OfflineBanner } from './components/OfflineBanner';
import { usePWAInstall } from './hooks/usePWAInstall';

function renderTrustIcon(key: TrustBadge['iconKey']) {
  switch (key) {
    case 'zap':
      return <Zap className="h-5 w-5 text-blue-400" />;
    case 'smartphone':
      return <Smartphone className="h-5 w-5 text-purple-400" />;
    case 'sliders':
      return <SlidersHorizontal className="h-5 w-5 text-blue-400" />;
    case 'globe':
      return <Globe className="h-5 w-5 text-purple-400" />;
  }
}

export default function App() {
  const [activePreview, setActivePreview] = useState<DemoProject | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [orders, setOrders] = useState<ClientOrder[]>(() => loadOrders());
  const [users, setUsers] = useState<RegisteredUser[]>(() => loadUsers());
  const [currentUser, setCurrentUser] = useState<RegisteredUser | null>(() =>
    loadCurrentUser(),
  );
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => loadSiteConfig());
  const [selectedPackageId, setSelectedPackageId] = useState<string>('business');
  const {
    isInstalled,
    isIOS,
    showGuideModal,
    setShowGuideModal,
    triggerDownloadApp,
  } = usePWAInstall();

  useEffect(() => {
    saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    saveUsers(users);
  }, [users]);

  useEffect(() => {
    saveCurrentUser(currentUser);
  }, [currentUser]);

  useEffect(() => {
    saveSiteConfig(siteConfig);
  }, [siteConfig]);

  // Refresh active user's lastActiveAt timestamp when returning to the app
  useEffect(() => {
    if (!currentUser) return;
    const now = new Date().toISOString();
    setUsers((prev) =>
      prev.map((u) =>
        u.email === currentUser.email ? { ...u, lastActiveAt: now, isActive: true } : u,
      ),
    );
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const allDemoProjects: DemoProject[] = [...DEMO_PROJECTS, ...siteConfig.customDemos];

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectPackageAndScroll = (packageId: string) => {
    setSelectedPackageId(packageId);
    setActivePreview(null);
    window.setTimeout(() => scrollToSection('order'), 60);
  };

  const handleOrderSimilarFromModal = (project: DemoProject) => {
    handleSelectPackageAndScroll(project.recommendedPackageId);
  };

  const handleClientSignIn = (profile: {
    name: string;
    email: string;
    provider: 'Email' | 'Google';
  }) => {
    const now = new Date().toISOString();
    const existing = users.find((u) => u.email === profile.email);
    const updatedUser: RegisteredUser = existing
      ? {
          ...existing,
          name: profile.name,
          provider: profile.provider,
          lastActiveAt: now,
          isActive: true,
        }
      : {
          id: `USR-${Date.now().toString(36).toUpperCase()}`,
          name: profile.name,
          email: profile.email,
          provider: profile.provider,
          loginAt: now,
          lastActiveAt: now,
          isActive: true,
        };

    setUsers((prev) => {
      if (existing) {
        return prev.map((u) => (u.email === profile.email ? updatedUser : u));
      }
      return [updatedUser, ...prev];
    });
    setCurrentUser(updatedUser);
  };

  const handleClientLogout = () => {
    if (currentUser) {
      const now = new Date().toISOString();
      setUsers((prev) =>
        prev.map((u) =>
          u.email === currentUser.email
            ? { ...u, isActive: false, lastActiveAt: now }
            : u,
        ),
      );
    }
    setCurrentUser(null);
  };

  const handleDeleteUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (target && currentUser && currentUser.email === target.email) {
      setCurrentUser(null);
    }
  };

  const handleCreateOrder = (order: ClientOrder) => {
    setOrders((prev) => [order, ...prev]);
    if (currentUser) {
      const now = new Date().toISOString();
      setUsers((prev) =>
        prev.map((u) =>
          u.email === currentUser.email ? { ...u, lastActiveAt: now, isActive: true } : u,
        ),
      );
    }
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order)),
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
  };

  return (
    <div id="top" className="min-h-screen bg-[#06070B] text-[#F1F5F9]">
      <Navbar
        currentUser={currentUser}
        onLoginClick={() => setAuthModalOpen(true)}
        onLogoutClick={handleClientLogout}
        onOrderClick={() => scrollToSection('order')}
        isAppInstalled={isInstalled}
        onDownloadAppClick={triggerDownloadApp}
      />

      <main>
        {/* 1. Hero Section */}
        <section className="hero-ambient-glow relative overflow-hidden border-b border-white/[0.07]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-sm font-medium text-blue-400">
                  By Veeresh Bandgar — Professional Websites &amp; Web Apps
                </p>
                <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
                  Apne Business Ya Channel Ke Liye Professional Website Banwayein
                </h1>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Fast, Mobile-Friendly &amp; Modern Websites — Sirf 2 Din Mein Delivery!
                  Banwayein Veeresh Bandgar se.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => scrollToSection('demos')}
                    className="btn-neon inline-flex items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View Live Demos
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <a
                    href={siteConfig.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-blue-400/50 hover:bg-white/[0.07] whitespace-nowrap shrink-0"
                  >
                    <Send className="h-4 w-4 text-blue-400" />
                    Message on Telegram
                  </a>
                  {!isInstalled && (
                    <button
                      type="button"
                      onClick={triggerDownloadApp}
                      className="btn-neon inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      Download VB Studio App
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0D1018] shadow-2xl sm:h-96 lg:h-full lg:min-h-[420px]">
                  <img
                    src={HERO_IMAGE.src}
                    alt={HERO_IMAGE.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06070B]/70 via-transparent to-transparent" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Live Demo Showcase */}
        <section id="demos" className="scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-400">
                Interactive Live Demos
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                Try How Your Website Will Look &amp; Work
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                Open any sample project below to click through live menus, filters, mobile
                views, and booking flows right inside your browser.
              </p>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {allDemoProjects.map((project) => {
                const recommended = siteConfig.packages.find(
                  (p) => p.id === project.recommendedPackageId,
                );
                return (
                  <article
                    key={project.id}
                    className="card-hairline group flex flex-col overflow-hidden rounded-2xl transition-colors duration-200 hover:border-blue-500/40"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#101829] to-[#1A132B]">
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0D1018] via-[#0D1018]/20 to-transparent" />
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-xs text-slate-400">{project.subtitle}</p>
                      <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-white">
                        {project.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {project.description}
                      </p>

                      <div className="mt-auto pt-6 border-t border-white/[0.08] flex flex-col gap-3">
                        <button
                          type="button"
                          onClick={() => setActivePreview(project)}
                          className="btn-neon inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                          Live Preview
                        </button>
                        {recommended && (
                          <button
                            type="button"
                            onClick={() => handleOrderSimilarFromModal(project)}
                            className="text-xs font-medium text-slate-300 transition-colors hover:text-blue-300 cursor-pointer"
                          >
                            Order similar · {recommended.name} (
                            {formatINR(recommended.numericPrice)})
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Pricing Packages */}
        <section
          id="pricing"
          className="scroll-mt-20 border-t border-white/[0.07] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-purple-400">
                Transparent Pricing (INR)
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                Simple Packages Built for Fast Launch
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                No hidden charges. Choose the plan that matches your goal and book
                directly via Telegram.
              </p>
            </div>

            <div className="mt-12 grid items-stretch gap-8 lg:grid-cols-3">
              {siteConfig.packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`flex flex-col rounded-2xl p-7 ${
                    pkg.isPopular ? 'card-hairline-popular' : 'card-hairline'
                  }`}
                >
                  <div className="min-h-[20px]">
                    {pkg.isPopular ? (
                      <p className="text-xs font-semibold text-blue-300">
                        Most Popular
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400">{pkg.delivery}</p>
                    )}
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white">
                    {pkg.name}
                  </h3>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-display text-4xl font-bold tracking-tight tabular-nums text-white">
                      {formatINR(pkg.numericPrice)}
                    </span>
                    <span className="text-sm text-slate-400">one-time</span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-300">
                    {pkg.summary}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-white/[0.08] pt-6 text-sm text-slate-200 flex-1">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            pkg.isPopular ? 'text-blue-400' : 'text-purple-400'
                          }`}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => handleSelectPackageAndScroll(pkg.id)}
                    className={`mt-8 w-full rounded-lg px-4 py-3 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      pkg.isPopular
                        ? 'btn-neon text-white'
                        : 'border border-white/15 bg-white/[0.04] text-white hover:border-blue-400/50 hover:bg-white/[0.08]'
                    }`}
                  >
                    Choose {pkg.name.split(' ')[0]} Plan
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Trust & Why Choose Us */}
        <section
          id="why-us"
          className="scroll-mt-20 border-t border-white/[0.07] py-20 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-blue-400">Why Choose Us</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl [text-wrap:balance]">
                Built for Speed, Reliability &amp; Easy Control
              </h2>
            </div>

            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_BADGES.map((badge) => (
                <div
                  key={badge.index}
                  className="border-t border-white/15 pt-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    {renderTrustIcon(badge.iconKey)}
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      {badge.index}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    {badge.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-400">
                    {badge.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Direct Order Form & Instant Telegram Chat */}
        <OrderSection
          packages={siteConfig.packages}
          selectedPackageId={selectedPackageId}
          onPackageChange={setSelectedPackageId}
          telegramUrl={siteConfig.telegramUrl}
          telegramBotToken={siteConfig.telegramBotToken}
          telegramAdminChatId={siteConfig.telegramAdminChatId}
          currentUser={currentUser}
          onCreateOrder={handleCreateOrder}
        />
      </main>

      {/* 6. Footer */}
      <footer className="border-t border-white/[0.07] bg-[#05060A]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <p className="text-sm text-slate-400">
            VB Studio © 2026 | Founded &amp; Developed by Veeresh Bandgar
          </p>
          <div className="flex items-center gap-6">
            <a
              href={siteConfig.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              <Send className="h-4 w-4 text-blue-400" />
              Telegram
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
            </a>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin Login
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Live Preview Modal */}
      <LivePreviewModal
        project={activePreview}
        packages={siteConfig.packages}
        onClose={() => setActivePreview(null)}
        onOrderSimilar={handleOrderSimilarFromModal}
      />

      {/* Passwordless Client Login / Sign Up Modal */}
      <ClientAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSignIn={handleClientSignIn}
      />

      {/* Secret Admin Panel Modal */}
      <AdminPanelModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        orders={orders}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        users={users}
        onDeleteUser={handleDeleteUser}
        siteConfig={siteConfig}
        onSaveSiteConfig={setSiteConfig}
      />

      {/* PWA Install Guide Modal (iOS & non-auto-prompt browsers) */}
      <InstallGuideModal
        isOpen={showGuideModal}
        isIOS={isIOS}
        onClose={() => setShowGuideModal(false)}
      />

      {/* Offline Connectivity Indicator */}
      <OfflineBanner />
    </div>
  );
}

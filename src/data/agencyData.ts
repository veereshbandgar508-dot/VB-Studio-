export type DemoId = 'local-business' | 'gaming-tournament' | 'creator-portfolio';

export type OrderStatus = 'Pending' | 'In Progress' | 'Completed';

export interface DemoProject {
  id: string;
  builtInId?: DemoId;
  title: string;
  subtitle: string;
  categoryLine: string;
  description: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  recommendedPackageId: string;
  previewDomain: string;
  externalPreviewUrl?: string;
  priceOverride?: number;
  isCustom?: boolean;
}

export interface PricingPackage {
  id: string;
  name: string;
  numericPrice: number;
  delivery: string;
  summary: string;
  isPopular?: boolean;
  isCustom?: boolean;
  features: string[];
  demoUrl?: string;
  demoImage?: string;
}

export interface ClientOrder {
  id: string;
  name: string;
  email?: string;
  telegramUsername: string;
  packageId: string;
  packageName: string;
  packagePrice: number;
  status: OrderStatus;
  createdAt: string;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  provider: 'Email' | 'Google';
  loginAt: string;
  lastActiveAt: string;
  isActive: boolean;
}

export interface SiteConfig {
  telegramUrl: string;
  telegramBotToken: string;
  telegramAdminChatId: string;
  packages: PricingPackage[];
  customDemos: DemoProject[];
}

export interface TrustBadge {
  title: string;
  detail: string;
  index: string;
  iconKey: 'zap' | 'smartphone' | 'sliders' | 'globe';
}

export const DEFAULT_TELEGRAM_URL = 'https://t.me/YOUR_TELEGRAM_USERNAME';
export const ADMIN_PIN = 'veeresh2026';

export const ORDERS_STORAGE_KEY = 'vb_agency_orders_v1';
export const CONFIG_STORAGE_KEY = 'vb_agency_config_v2';
export const USERS_STORAGE_KEY = 'vb_agency_users_v1';
export const CURRENT_USER_STORAGE_KEY = 'vb_agency_current_user_v1';

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_agency_showcase_1798297409911.jpg',
  alt: 'Dark modern web development studio desk with ultrawide monitor showing UI wireframes',
};

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function normalizeTelegramUsername(input: string): string {
  const trimmed = input.trim().replace(/^https?:\/\/(www\.)?t\.me\//i, '');
  const withoutAt = trimmed.replace(/^@+/, '').replace(/\s+/g, '');
  return withoutAt ? `@${withoutAt}` : '';
}

export function getTelegramProfileUrl(username: string): string {
  const handle = username.trim().replace(/^@+/, '');
  if (!/^[a-zA-Z0-9_]{3,64}$/.test(handle)) {
    return DEFAULT_TELEGRAM_URL;
  }
  return `https://t.me/${handle}`;
}

export function sanitizeTelegramUrl(url: string): string {
  const trimmed = url.trim();
  if (/^https?:\/\/(www\.)?(t\.me|telegram\.me)\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^@?[a-zA-Z0-9_]{3,64}$/.test(trimmed)) {
    return `https://t.me/${trimmed.replace(/^@/, '')}`;
  }
  return DEFAULT_TELEGRAM_URL;
}

export function sanitizeHttpUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-zA-Z0-9][a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return '';
}

export function sanitizeImageSrc(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/')) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

export function buildTelegramChatUrl(
  baseTelegramUrl: string,
  order?: { name: string; telegramUsername: string; packageName: string; packagePrice: number },
): string {
  const safeBase = sanitizeTelegramUrl(baseTelegramUrl);
  if (!order) return safeBase;
  const text = [
    `Hi Veeresh Bandgar, mujhe ${order.packageName} (${formatINR(order.packagePrice)}) website banwani hai!`,
    `Name: ${order.name}`,
    `Telegram: ${order.telegramUsername}`,
  ].join('\n');
  const separator = safeBase.includes('?') ? '&' : '?';
  return `${safeBase}${separator}text=${encodeURIComponent(text)}`;
}

export interface TelegramSendResult {
  sent: boolean;
  skipped?: boolean;
  error?: string;
}

export async function sendTelegramBotMessage(
  botToken: string,
  chatId: string,
  text: string,
): Promise<TelegramSendResult> {
  const token = botToken.trim();
  const targetChatId = chatId.trim();
  if (!token || !targetChatId) {
    return { sent: false, skipped: true };
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: targetChatId,
          text,
        }),
      },
    );

    if (!response.ok) {
      let detail = `HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as { description?: string };
        if (errJson.description) {
          detail = errJson.description;
        }
      } catch {
        // Keep HTTP code detail
      }
      return { sent: false, error: detail };
    }

    return { sent: true };
  } catch {
    return {
      sent: false,
      error: 'Network blocked or unreachable from browser. Order saved in Admin Panel.',
    };
  }
}

export const DEMO_PROJECTS: DemoProject[] = [
  {
    id: 'local-business',
    builtInId: 'local-business',
    title: 'Local Business & Shop Website',
    subtitle: 'Gym, Salon, Kirana, Coaching',
    categoryLine: 'Business & Shop · Telegram Ordering · Mobile First',
    description:
      'Service catalogue, location map, transparent pricing list, and direct Telegram order or booking button designed to turn local visitors into daily customers.',
    image: '/src/assets/images/demo_local_business_1798297410116.jpg',
    imageAlt: 'Modern dark-lit gym and fitness studio interior',
    highlights: [
      'Switch templates: Gym, Salon, Kirana & Coaching',
      'Instant Telegram order cart & inquiry trigger',
      'Clean service rates & opening hours layout',
    ],
    recommendedPackageId: 'business',
    previewDomain: 'ironpulse-studio.in',
  },
  {
    id: 'gaming-tournament',
    builtInId: 'gaming-tournament',
    title: 'Gaming Tournament & Community App',
    subtitle: 'Free Fire / BGMI Tournaments',
    categoryLine: 'Esports Platform · Live Slots · Squad Registration',
    description:
      'Built for tournament organizers and gaming guilds with live slot counters, prize pool breakdowns, room ID schedules, and fast one-tap squad registration.',
    image: '/src/assets/images/demo_gaming_esports_1798297410039.jpg',
    imageAlt: 'Dark esports gaming battlestation with curved monitor and violet blue lighting',
    highlights: [
      'Filter matches by Free Fire, BGMI & TDM',
      'Live slot progress and instant squad entry form',
      'Points table & prize pool distribution view',
    ],
    recommendedPackageId: 'custom',
    previewDomain: 'apexarena.gg',
  },
  {
    id: 'creator-portfolio',
    builtInId: 'creator-portfolio',
    title: 'Creator & Influencer Portfolio',
    subtitle: 'Bio Link, Digital Store & Booking',
    categoryLine: 'Creator Hub · Digital Store · Brand Collabs',
    description:
      'Replace plain link trees with a fast personal hub featuring your best work, downloadable presets or guides, social links, and a direct sponsorship booking flow.',
    image: '/src/assets/images/demo_creator_studio_1798297410840.jpg',
    imageAlt: 'Minimalist dark content creator studio with cinema camera and microphone',
    highlights: [
      'Curated social links & creator media kit stats',
      'Digital product store with instant preview drawer',
      'Direct brand collaboration & shoot booking form',
    ],
    recommendedPackageId: 'starter',
    previewDomain: 'aaravcreates.com',
  },
];

export const DEFAULT_PACKAGES: PricingPackage[] = [
  {
    id: 'starter',
    name: 'Starter Portfolio Website',
    numericPrice: 3499,
    delivery: '2-Day Delivery',
    summary: 'Ideal for creators, freelancers, and personal brands starting out online.',
    features: [
      '1-Page Modern Design',
      'Mobile Friendly',
      'Social Links',
      '2-Day Delivery',
    ],
  },
  {
    id: 'business',
    name: 'Business & Shop Website',
    numericPrice: 5999,
    delivery: '2-Day Delivery',
    summary: 'Everything a local shop, gym, salon, or coaching centre needs to get daily leads.',
    isPopular: true,
    features: [
      'Multi-Section Site',
      'Service Catalogue',
      'Telegram Order Integration',
      'Custom .in/.com Domain Setup',
    ],
  },
  {
    id: 'custom',
    name: 'Custom Web App + Admin Panel',
    numericPrice: 8999,
    delivery: 'Fast Turnaround',
    summary: 'Complete platform with your own control panel for tournaments, stores, or booking apps.',
    features: [
      'Full Web App',
      'Easy Admin Dashboard to Edit Content',
      'Payment QR/Gateway Setup',
      'Priority Support',
    ],
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  telegramUrl: DEFAULT_TELEGRAM_URL,
  telegramBotToken: '',
  telegramAdminChatId: '',
  packages: DEFAULT_PACKAGES,
  customDemos: [],
};

export const TRUST_BADGES: TrustBadge[] = [
  {
    index: '01',
    title: '2-Day Fast Delivery',
    detail: 'Focused sprint execution from brief to live link in just 48 hours without sacrificing polish.',
    iconKey: 'zap',
  },
  {
    index: '02',
    title: '100% Mobile Friendly',
    detail: 'Engineered mobile-first so visitors from Telegram and social links enjoy a fast, smooth site.',
    iconKey: 'smartphone',
  },
  {
    index: '03',
    title: 'Easy Admin Panel',
    detail: 'Update prices, add new services, manage users, or review orders yourself in seconds.',
    iconKey: 'sliders',
  },
  {
    index: '04',
    title: 'Custom .in / .com Domain Support',
    detail: 'Full setup help with DNS, SSL security, and connecting your own branded domain name.',
    iconKey: 'globe',
  },
];

export function loadOrders(): ClientOrder[] {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: ClientOrder[]): void {
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadUsers(): RegisteredUser[] {
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUsers(users: RegisteredUser[]): void {
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadCurrentUser(): RegisteredUser | null {
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RegisteredUser;
    if (!parsed || !parsed.email || !parsed.name) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCurrentUser(user: RegisteredUser | null): void {
  try {
    if (!user) {
      window.localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
    } else {
      window.localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore storage errors gracefully
  }
}

export function loadSiteConfig(): SiteConfig {
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;

    const telegramUrl =
      typeof parsed.telegramUrl === 'string' && parsed.telegramUrl.trim()
        ? sanitizeTelegramUrl(parsed.telegramUrl)
        : DEFAULT_TELEGRAM_URL;

    const telegramBotToken =
      typeof parsed.telegramBotToken === 'string' ? parsed.telegramBotToken.trim() : '';

    const telegramAdminChatId =
      typeof parsed.telegramAdminChatId === 'string'
        ? parsed.telegramAdminChatId.trim()
        : '';

    const mergedDefaults = DEFAULT_PACKAGES.map((defaultPkg) => {
      const savedPkg = Array.isArray(parsed.packages)
        ? parsed.packages.find((p) => p && p.id === defaultPkg.id)
        : undefined;
      const numericPrice =
        savedPkg &&
        typeof savedPkg.numericPrice === 'number' &&
        Number.isFinite(savedPkg.numericPrice) &&
        savedPkg.numericPrice >= 0
          ? Math.round(savedPkg.numericPrice)
          : defaultPkg.numericPrice;
      return { ...defaultPkg, numericPrice };
    });

    const customPackages = Array.isArray(parsed.packages)
      ? parsed.packages.filter(
          (p): p is PricingPackage =>
            Boolean(p && p.isCustom && p.id && p.name && typeof p.numericPrice === 'number'),
        )
      : [];

    const customDemos = Array.isArray(parsed.customDemos)
      ? parsed.customDemos.filter(
          (d): d is DemoProject => Boolean(d && d.id && d.title && d.isCustom),
        )
      : [];

    return {
      telegramUrl,
      telegramBotToken,
      telegramAdminChatId,
      packages: [...mergedDefaults, ...customPackages],
      customDemos,
    };
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export function saveSiteConfig(config: SiteConfig): void {
  try {
    window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

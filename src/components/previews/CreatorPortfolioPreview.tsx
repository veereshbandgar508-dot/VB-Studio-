import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Instagram,
  Mail,
  Play,
  ShoppingBag,
  Youtube,
} from 'lucide-react';

type CreatorTab = 'links' | 'store' | 'booking';

const DIGITAL_PRODUCTS = [
  {
    id: 'p1',
    title: 'Cinematic Reel LUTs Pack',
    format: '18 Color Grades · .CUBE',
    price: 299,
  },
  {
    id: 'p2',
    title: 'Viral Editing Transitions',
    format: 'Premiere & CapCut Templates',
    price: 499,
  },
  {
    id: 'p3',
    title: 'Creator Media Kit Template',
    format: 'Editable PDF + Brand Pitch Script',
    price: 199,
  },
];

export function CreatorPortfolioPreview({ isMobileView }: { isMobileView: boolean }) {
  const [tab, setTab] = useState<CreatorTab>('links');
  const [purchased, setPurchased] = useState<Record<string, boolean>>({});
  const [brandName, setBrandName] = useState('');
  const [brandEmail, setBrandEmail] = useState('');
  const [campaignNote, setCampaignNote] = useState('');
  const [bookingSent, setBookingSent] = useState(false);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingSent(true);
  };

  return (
    <div className="min-h-full bg-[#090B11] text-[#F1F5F9]">
      <div className={`mx-auto max-w-2xl ${isMobileView ? 'p-4 space-y-5' : 'p-6 md:p-8 space-y-6'}`}>
        {/* Profile Header */}
        <div className="flex flex-col items-center text-center">
          <div className="h-24 w-24 overflow-hidden rounded-full border border-blue-400/40 bg-[#121722] p-1">
            <img
              src="/src/assets/images/demo_creator_studio_1798297410840.jpg"
              alt="Creator studio profile"
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-full object-cover"
            />
          </div>
          <h4 className="mt-4 font-display text-2xl font-semibold tracking-tight text-white">
            Aarav Creates
          </h4>
          <p className="mt-1 text-sm text-slate-300">
            Tech Reviews · Filmmaking · 180K+ Community
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Mumbai, India · Available for Q1 Brand Campaigns
          </p>
        </div>

        {/* Segmented tabs */}
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-[#0D1018] p-1">
          {[
            { id: 'links' as CreatorTab, label: 'Bio Links' },
            { id: 'store' as CreatorTab, label: 'Digital Store' },
            { id: 'booking' as CreatorTab, label: 'Book Collab' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`whitespace-nowrap shrink-0 rounded-lg py-2 text-xs font-semibold transition-colors ${
                tab === item.id
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === 'links' && (
          <div className="space-y-3">
            {[
              {
                icon: Youtube,
                label: 'Latest Tech Setup Tour (4K)',
                meta: 'YouTube · 124K views',
              },
              {
                icon: Instagram,
                label: 'Daily Reels & Behind The Scenes',
                meta: 'Instagram · @aaravcreates',
              },
              {
                icon: Play,
                label: 'Camera Gear & Desk List',
                meta: 'Affiliate links & reviews',
              },
              {
                icon: ShoppingBag,
                label: 'Download My Editing Packs',
                meta: 'Starts at ₹199',
                switchTo: 'store' as CreatorTab,
              },
            ].map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => {
                    if (link.switchTo) {
                      setTab(link.switchTo);
                    }
                  }}
                  className="flex w-full items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0D1018] px-4 py-3.5 text-left transition-colors hover:border-blue-500/40 hover:bg-[#121722]"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 text-blue-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{link.label}</div>
                      <div className="text-xs text-slate-400">{link.meta}</div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500" />
                </button>
              );
            })}
          </div>
        )}

        {tab === 'store' && (
          <div className="space-y-3">
            {DIGITAL_PRODUCTS.map((product) => {
              const owned = Boolean(purchased[product.id]);
              return (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#0D1018] p-4"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{product.title}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{product.format}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-semibold tabular-nums text-blue-300">
                      ₹{product.price}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPurchased((prev) => ({ ...prev, [product.id]: true }))
                      }
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                        owned
                          ? 'border border-blue-500/40 bg-blue-500/15 text-blue-200'
                          : 'btn-neon text-white'
                      }`}
                    >
                      {owned ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added (Demo)
                        </>
                      ) : (
                        'Get Pack'
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
            <p className="text-center text-xs text-slate-400">
              In your live site, customers pay via UPI QR or Razorpay and receive instant
              download access.
            </p>
          </div>
        )}

        {tab === 'booking' && (
          <div className="rounded-xl border border-white/10 bg-[#0D1018] p-5">
            {bookingSent ? (
              <div className="space-y-3 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/20 text-blue-300">
                  <Check className="h-5 w-5" />
                </div>
                <h5 className="font-display text-lg font-semibold text-white">
                  Inquiry Sent (Demo Preview)
                </h5>
                <p className="text-xs text-slate-300">
                  Thanks {brandName || 'there'}. Your collaboration brief has been previewed
                  successfully.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookingSent(false);
                    setBrandName('');
                    setBrandEmail('');
                    setCampaignNote('');
                  }}
                  className="text-xs font-medium text-blue-300 underline-offset-4 hover:underline"
                >
                  Send another test inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-3.5">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <Mail className="h-4 w-4 text-purple-400" />
                  <span>Brand Collaboration Request</span>
                </div>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Brand / Agency Name"
                  className="w-full rounded-lg border border-white/15 bg-[#090B11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={brandEmail}
                  onChange={(e) => setBrandEmail(e.target.value)}
                  placeholder="Work Email"
                  className="w-full rounded-lg border border-white/15 bg-[#090B11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <textarea
                  rows={3}
                  value={campaignNote}
                  onChange={(e) => setCampaignNote(e.target.value)}
                  placeholder="Campaign deliverable (Reel, YouTube integration, budget range)"
                  className="w-full resize-none rounded-lg border border-white/15 bg-[#090B11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-neon w-full rounded-lg px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Send Booking Request
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

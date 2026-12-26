import { useState } from 'react';
import {
  Check,
  Clock,
  MapPin,
  Minus,
  Plus,
  Send,
  ShoppingBag,
} from 'lucide-react';

type BusinessType = 'gym' | 'salon' | 'kirana' | 'coaching';

interface BusinessItem {
  id: string;
  name: string;
  meta: string;
  price: number;
}

interface BusinessPreset {
  id: BusinessType;
  label: string;
  brand: string;
  tagline: string;
  hours: string;
  location: string;
  items: BusinessItem[];
}

const BUSINESS_PRESETS: Record<BusinessType, BusinessPreset> = {
  gym: {
    id: 'gym',
    label: 'Gym',
    brand: 'IronPulse Fitness',
    tagline: 'Strength training, cardio zone, and personal coaching with flexible monthly plans.',
    hours: '6:00 AM – 10:30 PM',
    location: 'MG Road, Main Market',
    items: [
      { id: 'g1', name: 'Monthly Membership', meta: 'Gym Floor + Cardio', price: 1200 },
      { id: 'g2', name: 'Quarterly Transformation', meta: '3 Months + Diet Plan', price: 3200 },
      { id: 'g3', name: 'Personal Training Pack', meta: '12 One-on-One Sessions', price: 4500 },
    ],
  },
  salon: {
    id: 'salon',
    label: 'Salon',
    brand: 'Studio Velvet Salon',
    tagline: 'Modern haircuts, grooming, skincare, and bridal styling by certified artists.',
    hours: '10:00 AM – 9:00 PM',
    location: 'Station Road, Near City Plaza',
    items: [
      { id: 's1', name: 'Haircut & Styling', meta: 'Wash + Blow Dry', price: 499 },
      { id: 's2', name: 'Beard Trim & Facial', meta: 'Charcoal Cleanup', price: 699 },
      { id: 's3', name: 'Keratin Smooth Care', meta: 'Full Length Treatment', price: 2999 },
    ],
  },
  kirana: {
    id: 'kirana',
    label: 'Kirana',
    brand: 'Shree Ganesh Mart',
    tagline: 'Fresh groceries, dairy, and household essentials delivered home in 30 minutes.',
    hours: '7:30 AM – 10:00 PM',
    location: 'Shivaji Nagar, Sector 2',
    items: [
      { id: 'k1', name: 'Chakki Fresh Atta (10 kg)', meta: 'Whole Wheat Pack', price: 430 },
      { id: 'k2', name: 'Basmati Rice (5 kg)', meta: 'Daily Royal Grain', price: 520 },
      { id: 'k3', name: 'Cold-Pressed Oil (1 L)', meta: 'Refill Pouch', price: 165 },
    ],
  },
  coaching: {
    id: 'coaching',
    label: 'Coaching',
    brand: 'Horizon Academy',
    tagline: 'Small-batch foundation classes for Board Exams, JEE, and NEET preparation.',
    hours: '8:00 AM – 8:00 PM',
    location: 'College Road, 2nd Floor',
    items: [
      { id: 'c1', name: 'Class 10 Board Batch', meta: 'Maths + Science + Tests', price: 1800 },
      { id: 'c2', name: 'JEE / NEET Weekend', meta: 'Problem Solving Series', price: 2500 },
      { id: 'c3', name: 'Spoken English Course', meta: '8-Week Live Batch', price: 1499 },
    ],
  },
};

export function LocalBusinessPreview({ isMobileView }: { isMobileView: boolean }) {
  const [selectedType, setSelectedType] = useState<BusinessType>('gym');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderSent, setOrderSent] = useState(false);

  const preset = BUSINESS_PRESETS[selectedType];

  const handleTypeChange = (type: BusinessType) => {
    setSelectedType(type);
    setCart({});
    setOrderSent(false);
  };

  const updateQty = (itemId: string, delta: number) => {
    setOrderSent(false);
    setCart((prev) => {
      const nextQty = (prev[itemId] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: nextQty };
    });
  };

  const cartItems = preset.items.filter((item) => (cart[item.id] || 0) > 0);
  const totalCount = cartItems.reduce((sum, item) => sum + (cart[item.id] || 0), 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + (cart[item.id] || 0) * item.price,
    0,
  );

  return (
    <div className="min-h-full bg-[#090B11] text-[#F1F5F9]">
      {/* Business template switcher toolbar inside preview */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D1018]/95 px-5 py-3 backdrop-blur-sm">
        <span className="text-xs font-medium text-slate-400">
          Switch business demo:
        </span>
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-white/5 p-1">
          {(Object.keys(BUSINESS_PRESETS) as BusinessType[]).map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => handleTypeChange(type)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {BUSINESS_PRESETS[type].label}
              </button>
            );
          })}
        </div>
      </div>

      <div className={`mx-auto ${isMobileView ? 'p-4 space-y-5' : 'p-6 md:p-8 space-y-7'}`}>
        {/* Mini business hero */}
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#101522]">
          <div className="relative h-44 w-full overflow-hidden">
            <img
              src="/src/assets/images/demo_local_business_1798297410116.jpg"
              alt={preset.brand}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B11] via-[#090B11]/60 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h4 className="font-display text-2xl font-semibold tracking-tight text-white">
                {preset.brand}
              </h4>
              <p className="mt-1 max-w-xl text-sm text-slate-200">{preset.tagline}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 px-5 py-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-blue-400" />
              {preset.hours}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-purple-400" />
              {preset.location}
            </span>
          </div>
        </div>

        {/* Service / product catalogue */}
        <div>
          <div className="mb-3 flex items-baseline justify-between">
            <h5 className="font-display text-base font-semibold text-white">
              Popular Plans & Services
            </h5>
            <span className="text-xs text-slate-400">Tap + to test Telegram cart</span>
          </div>
          <div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#0D1018]">
            {preset.items.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
                >
                  <div>
                    <div className="text-sm font-medium text-white">{item.name}</div>
                    <div className="text-xs text-slate-400">{item.meta}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm font-semibold tabular-nums text-blue-300">
                      ₹{item.price.toLocaleString('en-IN')}
                    </span>
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="whitespace-nowrap shrink-0 rounded-lg border border-blue-500/40 bg-blue-500/15 px-3 py-1.5 text-xs font-medium text-blue-200 transition-colors hover:bg-blue-500/25"
                      >
                        Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          aria-label={`Remove ${item.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded text-slate-200 hover:bg-white/10"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-4 text-center font-mono text-xs tabular-nums text-white">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          aria-label={`Add one more ${item.name}`}
                          className="flex h-6 w-6 items-center justify-center rounded text-slate-200 hover:bg-white/10"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Simulated Telegram Order Bar */}
        <div className="rounded-xl border border-white/10 bg-[#111726] p-4">
          {orderSent ? (
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-300">
                <Check className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-white">
                  Simulated Telegram order prepared for {preset.brand}
                </p>
                <p className="text-xs text-slate-300">
                  {totalCount} item{totalCount === 1 ? '' : 's'} · Total ₹
                  {totalPrice.toLocaleString('en-IN')}. On your real website, this sends
                  the order directly to your Telegram chat and admin panel.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setOrderSent(false);
                    setCart({});
                  }}
                  className="pt-1 text-xs font-medium text-blue-300 underline-offset-4 hover:underline"
                >
                  Clear demo cart
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShoppingBag className="h-5 w-5 text-blue-400" />
                <div>
                  <div className="text-sm font-medium text-white">
                    {totalCount > 0
                      ? `${totalCount} selected · ₹${totalPrice.toLocaleString('en-IN')}`
                      : 'Select any plan or item above'}
                  </div>
                  <div className="text-xs text-slate-400">
                    Customers send orders directly to your Telegram
                  </div>
                </div>
              </div>
              <button
                type="button"
                disabled={totalCount === 0}
                onClick={() => setOrderSent(true)}
                className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                  totalCount > 0
                    ? 'btn-neon text-white cursor-pointer'
                    : 'bg-white/10 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Send className="h-3.5 w-3.5" />
                Test Telegram Order
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

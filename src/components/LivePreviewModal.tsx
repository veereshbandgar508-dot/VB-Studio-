import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Lock,
  Monitor,
  Smartphone,
  X,
} from 'lucide-react';
import {
  formatINR,
  sanitizeHttpUrl,
  type DemoProject,
  type PricingPackage,
} from '../data/agencyData';
import { LocalBusinessPreview } from './previews/LocalBusinessPreview';
import { GamingTournamentPreview } from './previews/GamingTournamentPreview';
import { CreatorPortfolioPreview } from './previews/CreatorPortfolioPreview';

interface LivePreviewModalProps {
  project: DemoProject | null;
  packages: PricingPackage[];
  onClose: () => void;
  onOrderSimilar: (project: DemoProject) => void;
}

export function LivePreviewModal({
  project,
  packages,
  onClose,
  onOrderSimilar,
}: LivePreviewModalProps) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  useEffect(() => {
    if (project) {
      setViewport('desktop');
    }
  }, [project]);

  if (!project) return null;

  const recommended = packages.find((p) => p.id === project.recommendedPackageId);
  const externalUrl = project.externalPreviewUrl
    ? sanitizeHttpUrl(project.externalPreviewUrl)
    : '';

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Live preview of ${project.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-modal-panel flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0E16] shadow-2xl">
        {/* Browser chrome toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0D1018] px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </div>
            <div className="flex min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-[#06070B] px-3 py-1.5 text-xs text-slate-300">
              <Lock className="h-3 w-3 shrink-0 text-blue-400" />
              <span className="truncate font-mono">{project.previewDomain}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Viewport switcher */}
            <div className="hidden sm:flex items-center gap-1 rounded-lg bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  viewport === 'desktop'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  viewport === 'mobile'
                    ? 'bg-white/15 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close live preview"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable preview stage */}
        <div className="flex-1 overflow-y-auto bg-[#05060A] p-3 sm:p-5">
          <div
            className={`mx-auto min-h-full overflow-hidden rounded-xl border border-white/10 bg-[#090B11] transition-all duration-200 ${
              viewport === 'mobile' ? 'max-w-[390px] shadow-2xl' : 'w-full'
            }`}
          >
            {project.builtInId === 'local-business' && (
              <LocalBusinessPreview isMobileView={viewport === 'mobile'} />
            )}
            {project.builtInId === 'gaming-tournament' && (
              <GamingTournamentPreview isMobileView={viewport === 'mobile'} />
            )}
            {project.builtInId === 'creator-portfolio' && (
              <CreatorPortfolioPreview isMobileView={viewport === 'mobile'} />
            )}
            {!project.builtInId && (
              <div className="p-6 sm:p-8 space-y-6">
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0D1018]">
                  <div className="aspect-[16/9] w-full bg-gradient-to-br from-[#101829] to-[#1A132B]">
                    {project.image && (
                      <img
                        src={project.image}
                        alt={project.imageAlt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-6 space-y-3">
                    <p className="text-xs font-medium text-blue-400">{project.subtitle}</p>
                    <h4 className="font-display text-2xl font-semibold text-white">
                      {project.title}
                    </h4>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {project.description}
                    </p>
                    {externalUrl && (
                      <div className="pt-2">
                        <a
                          href={externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-neon inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-white"
                        >
                          Open Full Demo Site
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer CTA inside modal */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0D1018] px-5 py-3.5">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold text-white">
              {project.title}
            </p>
            {recommended && (
              <p className="truncate text-xs text-slate-400">
                Recommended: {recommended.name} ({formatINR(recommended.numericPrice)})
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="whitespace-nowrap shrink-0 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/5 cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onOrderSimilar(project)}
              className="btn-neon inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Order Similar Website
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { X, Trash2, Copy, Check, MessageCircle, ArrowUpRight, Layers } from 'lucide-react';
import { GarageBuild, MAX_SAVED_BUILDS } from '../utils/storage';
import { buildWhatsAppGarageUrl, formatINR } from '../utils/format';

interface Props {
  builds: GarageBuild[];
  onClose: () => void;
  onRemoveBuild: (buildCode: string) => void;
  onOpenBuild: (build: GarageBuild) => void;
}

export function GarageDrawer({ builds, onClose, onRemoveBuild, onOpenBuild }: Props) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [onClose]);

  const lowestPrice = useMemo(
    () => (builds.length > 0 ? Math.min(...builds.map((b) => b.netOnRoad)) : 0),
    [builds]
  );

  const whatsappAllUrl = useMemo(() => buildWhatsAppGarageUrl(builds), [builds]);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1600);
  };

  return (
    <div
      className="no-print animate-backdrop-fade fixed inset-0 z-50 flex justify-end bg-[#050608]/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="My Saved Builds Garage"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="obsidian-scroll flex h-full w-full max-w-[440px] flex-col border-l border-white/10 bg-[#0B0D11] text-[#F9F8F6] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.14em] text-[#C5A47E]">
              PERSONAL COLLECTION · {builds.length}/{MAX_SAVED_BUILDS}
            </p>
            <h2 className="font-display mt-1 text-[22px] font-bold tracking-[-0.025em] text-[#F9F8F6]">
              My Saved Builds
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close garage drawer"
            className="inline-flex h-9 w-9 items-center justify-center border border-white/15 text-[#F9F8F6] transition-colors hover:border-[#C5A47E] hover:text-[#C5A47E]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Saved Builds List */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {builds.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center border border-dashed border-white/15 px-6 py-12 text-center">
              <Layers className="h-7 w-7 text-[#C5A47E]/70" />
              <p className="font-display mt-4 text-[17px] font-semibold text-[#F9F8F6]">
                Your garage is empty
              </p>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-white/50">
                Open any car in the 3D Studio and save up to 3 custom builds to compare pricing or share together on WhatsApp.
              </p>
            </div>
          ) : (
            <>
              {/* Quick Price Comparison Strip when 2+ builds exist */}
              {builds.length >= 2 && (
                <div className="border border-[#C5A47E]/30 bg-[#12151C] p-4">
                  <p className="font-mono text-[10px] tracking-[0.12em] text-[#C5A47E]">
                    PRICE SPREAD COMPARISON (KA-38)
                  </p>
                  <div className="mt-3 space-y-2">
                    {[...builds]
                      .sort((a, b) => a.netOnRoad - b.netOnRoad)
                      .map((b) => {
                        const diff = b.netOnRoad - lowestPrice;
                        return (
                          <div key={`cmp-${b.buildCode}`} className="flex items-center justify-between gap-3 text-[12px]">
                            <span className="truncate text-white/80">
                              {b.modelName} <span className="text-white/40">({b.variantName})</span>
                            </span>
                            <span className="shrink-0 font-mono tabular-nums text-[#F9F8F6]">
                              {formatINR(b.netOnRoad)}
                              {diff > 0 && (
                                <span className="ml-1.5 text-[10px] text-[#C5A47E]">+{formatINR(diff)}</span>
                              )}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Individual Saved Build Cards */}
              {builds.map((build) => (
                <article
                  key={build.buildCode}
                  className="animate-stagger-in border border-white/10 bg-[#12151C] transition-colors hover:border-white/25"
                >
                  {build.imageUrl && (
                    <div className="relative flex h-32 items-center justify-center overflow-hidden bg-[#F6F5F1] px-4 py-2">
                      <img
                        src={build.imageUrl}
                        alt={build.modelName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                      <span
                        className="absolute right-3 top-3 h-4 w-4 rounded-full border border-[#0B0D11]/25 shadow-sm"
                        style={{ backgroundColor: build.paintHex }}
                        title={build.paintName}
                      />
                    </div>
                  )}

                  <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-display truncate text-[17px] font-bold text-[#F9F8F6]">
                          {build.modelName}
                        </h3>
                        <p className="mt-0.5 text-[12px] text-white/55">
                          {build.variantName} · {build.paintName} · {build.alloyName}
                        </p>
                      </div>
                      <p className="shrink-0 text-right font-mono text-[15px] font-semibold tabular-nums text-[#F9F8F6]">
                        {formatINR(build.netOnRoad)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-y border-white/10 py-2">
                      <button
                        type="button"
                        onClick={() => copyCode(build.buildCode)}
                        className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.04em] text-[#C5A47E] transition-opacity hover:opacity-80"
                      >
                        <span>{build.buildCode}</span>
                        {copiedCode === build.buildCode ? (
                          <Check className="h-3 w-3 text-white" />
                        ) : (
                          <Copy className="h-3 w-3 text-white/45" />
                        )}
                      </button>
                      <span className="truncate font-mono text-[10px] text-white/45">
                        {build.yardStatus}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenBuild(build)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#F9F8F6] px-3 py-2 text-[12px] font-semibold text-[#0B0D11] transition-colors hover:bg-[#C5A47E]"
                      >
                        Open in 3D
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveBuild(build.buildCode)}
                        aria-label={`Remove ${build.modelName} build`}
                        className="inline-flex items-center justify-center border border-white/15 px-3 py-2 text-white/55 transition-colors hover:border-[#B91C1C] hover:text-[#F87171]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </>
          )}
        </div>

        {/* Drawer Footer CTA */}
        {builds.length > 0 && (
          <div className="border-t border-white/10 bg-[#101319] p-5">
            <a
              href={whatsappAllUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 bg-[#C5A47E] px-5 py-3.5 text-[13px] font-semibold text-[#0B0D11] transition-colors hover:bg-[#F9F8F6]"
            >
              <MessageCircle className="h-4 w-4" />
              Share All {builds.length} {builds.length === 1 ? 'Build' : 'Builds'} on WhatsApp
            </a>
            <p className="mt-2.5 text-center font-mono text-[10px] tracking-[0.06em] text-white/40">
              SENDS DIRECTLY TO LAHOTI MOTORS · NAUBAD ROAD, BIDAR
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}

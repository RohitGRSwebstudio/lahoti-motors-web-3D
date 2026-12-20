import { useState, useCallback, MouseEvent } from 'react';
import { Sun, Sunset, Box, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { HERO_SHOWROOM_IMAGE } from '../data/arenaCatalog';
import { Showroom3DCanvas } from './Showroom3DCanvas';

interface Props {
  onBookTestDrive: () => void;
}

export function HeroSection({ onBookTestDrive }: Props) {
  const [ambience, setAmbience] = useState<'morning' | 'sunset'>('morning');
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [imageError, setImageError] = useState(false);

  const handleMouseMove = useCallback(
    (e: MouseEvent<HTMLElement>) => {
      if (viewMode === '3d') return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setParallax({ x: nx * -10, y: ny * -6 });
    },
    [viewMode]
  );

  const handleMouseLeave = useCallback(() => {
    setParallax({ x: 0, y: 0 });
  }, []);

  return (
    <section
      id="showroom"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full overflow-hidden bg-[#0B0D11]"
    >
      {/* Dramatic, uncropped full-bleed architectural showroom frame (min-h-[75vh]) */}
      <div className="relative min-h-[78vh] w-full sm:min-h-[82vh] lg:min-h-[85vh]">
        {viewMode === 'photo' ? (
          <div className="absolute inset-0 overflow-hidden bg-[#ECEAE3]">
            {!imageError ? (
              <img
                src={HERO_SHOWROOM_IMAGE}
                alt="Lahoti Motors Maruti Suzuki ARENA flagship showroom in Pratap Nagar, Naubad Road, Bidar"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover object-[center_42%] transition-all duration-700 ease-out"
                style={{
                  transform: `scale(1.03) translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
                  filter:
                    ambience === 'sunset'
                      ? 'brightness(0.92) contrast(1.06) saturate(1.18) sepia(0.24)'
                      : 'brightness(1.0) contrast(1.03) saturate(1.02)',
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#0B0D11] text-sm text-white/70">
                Lahoti Motors — Pratap Nagar, Naubad Road, Bidar
              </div>
            )}

            {/* Subtle golden wash only when Sunset ambience is active */}
            {ambience === 'sunset' && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(120deg, rgba(197, 164, 126, 0.24) 0%, rgba(16, 18, 22, 0.08) 65%)',
                }}
              />
            )}
          </div>
        ) : (
          <div className="absolute inset-0">
            <Showroom3DCanvas ambience={ambience} />
          </div>
        )}

        {/* Exact Bottom Edge Dark-Obsidian Vignette ONLY — keeps entire building & signage 100% clear */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%]"
          style={{
            background:
              'linear-gradient(to top, rgba(10,12,16,0.92) 0%, rgba(10,12,16,0.4) 45%, transparent 100%)',
          }}
        />

        {/* Minimal Floating Ambience & 3D Toggle — Top-Right corner over open sky */}
        <div className="absolute right-5 top-5 z-20 flex flex-wrap items-center justify-end gap-2 sm:right-8 sm:top-6">
          <div className="flex items-center border border-[#0B0D11]/12 bg-[#F9F8F6]/85 p-0.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setAmbience('morning')}
              className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[11px] font-semibold tracking-[0.02em] transition-colors ${
                ambience === 'morning' ? 'bg-[#0B0D11] text-[#F9F8F6]' : 'text-[#0B0D11]/70 hover:text-[#0B0D11]'
              }`}
            >
              <Sun className="h-3 w-3" />
              Morning
            </button>
            <button
              type="button"
              onClick={() => setAmbience('sunset')}
              className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[11px] font-semibold tracking-[0.02em] transition-colors ${
                ambience === 'sunset' ? 'bg-[#0B0D11] text-[#C5A47E]' : 'text-[#0B0D11]/70 hover:text-[#0B0D11]'
              }`}
            >
              <Sunset className="h-3 w-3" />
              Sunset
            </button>
          </div>

          <div className="flex items-center border border-[#0B0D11]/12 bg-[#F9F8F6]/85 p-0.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setViewMode('photo')}
              className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[11px] font-semibold tracking-[0.02em] transition-colors ${
                viewMode === 'photo' ? 'bg-[#0B0D11] text-[#F9F8F6]' : 'text-[#0B0D11]/70 hover:text-[#0B0D11]'
              }`}
            >
              <ImageIcon className="h-3 w-3" />
              Photo
            </button>
            <button
              type="button"
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[11px] font-semibold tracking-[0.02em] transition-colors ${
                viewMode === '3d' ? 'bg-[#0B0D11] text-[#F9F8F6]' : 'text-[#0B0D11]/70 hover:text-[#0B0D11]'
              }`}
            >
              <Box className="h-3 w-3" />
              3D View
            </button>
          </div>
        </div>

        {/* Floating Editorial Typography over Bottom Forecourt — ZERO box clutter */}
        <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1440px] flex-col justify-between gap-8 px-6 pb-10 pt-24 sm:pb-12 lg:flex-row lg:items-end lg:px-10 lg:pb-14">
          <div className="max-w-3xl">
            <p
              className="animate-stagger-in font-mono text-[11px] font-medium tracking-[0.14em] text-[#C5A47E] sm:text-[12px]"
              style={{ animationDelay: '60ms' }}
            >
              AUTHORISED MARUTI SUZUKI ARENA <span className="mx-2 text-white/30">·</span> PRATAP NAGAR, NAUBAD ROAD, BIDAR
            </p>
            <h1
              className="animate-stagger-in font-display mt-3.5 text-[clamp(2.1rem,4.5vw,4rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[#F9F8F6]"
              style={{ textWrap: 'balance', animationDelay: '150ms' }}
            >
              Where Bidar’s Driving Dreams Meet Tomorrow’s Engineering.
            </h1>
            <p
              className="animate-stagger-in mt-4 max-w-[60ch] text-[15px] leading-[1.6] text-white/75"
              style={{ animationDelay: '240ms' }}
            >
              North Karnataka’s landmark dealership serving Bidar, Gulbarga &amp; Yadgir with transparent on-road pricing, doorstep test drives, and certified True Value exchange.
            </p>
          </div>

          {/* Sharp Monochrome Luxury Buttons with Magnetic Hover Lift */}
          <div
            className="animate-stagger-in flex shrink-0 flex-wrap items-center gap-3.5"
            style={{ animationDelay: '310ms' }}
          >
            <a
              href="#lineup"
              className="magnetic-btn inline-flex items-center gap-2.5 whitespace-nowrap bg-[#F9F8F6] px-7 py-3.5 text-[13px] font-semibold tracking-[0.02em] text-[#0B0D11] hover:bg-[#C5A47E]"
            >
              Explore 3D Lineup
              <ArrowRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={onBookTestDrive}
              className="magnetic-btn inline-flex items-center justify-center whitespace-nowrap border border-white/30 bg-white/[0.06] px-7 py-3.5 text-[13px] font-semibold tracking-[0.02em] text-[#F9F8F6] backdrop-blur-md hover:border-white hover:bg-white/15"
            >
              Book Doorstep Test Drive
            </button>
          </div>
        </div>
      </div>

      {/* Slim Monochrome Editorial Metrics Strip immediately below hero frame */}
      <div className="border-t border-white/10 bg-[#0B0D11] text-[#F9F8F6]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 px-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-10">
          <div className="flex items-baseline justify-between py-5 sm:justify-start sm:gap-4 sm:pr-8">
            <span className="font-mono text-[13px] font-medium text-[#C5A47E]">01</span>
            <span className="text-[13px] font-medium text-white/85">Serving Bidar, Gulbarga &amp; Yadgir</span>
          </div>
          <div className="flex items-baseline justify-between py-5 sm:justify-center sm:gap-4 sm:px-8">
            <span className="font-mono text-[13px] font-medium text-[#C5A47E]">02</span>
            <span className="text-[13px] font-medium text-white/85">True Value Certified Exchange</span>
          </div>
          <div className="flex items-baseline justify-between py-5 sm:justify-end sm:gap-4 sm:pl-8">
            <span className="font-mono text-[13px] font-medium text-[#C5A47E]">03</span>
            <span className="text-[13px] font-medium text-white/85">Express Home Pickup &amp; Service</span>
          </div>
        </div>
      </div>
    </section>
  );
}

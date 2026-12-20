import { MouseEvent, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ARENA_MODELS, CarCategory, CarModel, CATEGORY_TABS } from '../data/arenaCatalog';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface Props {
  onSelectCar: (car: CarModel) => void;
}

interface CardProps {
  car: CarModel;
  index: number;
  visible: boolean;
  onSelect: (car: CarModel) => void;
}

function GalleryCard({ car, index, visible, onSelect }: CardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: py * -4.2, ry: px * 4.8, active: true });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(car)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="group relative flex flex-col overflow-hidden border border-[#0B0D11]/[0.08] bg-white text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-[#0B0D11]/25 hover:shadow-museum-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0D11]"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible
          ? `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(${tilt.active ? -6 : 0}px)`
          : 'translateY(26px)',
        transitionDelay: visible && !tilt.active ? `${Math.min(index, 8) * 55}ms` : '0ms',
      }}
    >
      {/* Crisp Pure-White Studio Cyclorama Visual + Soft Floor Contact Shadow */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-white px-4 pb-6 pt-5 sm:px-5">
        {/* Soft studio floor radial contact shadow */}
        <div
          className="pointer-events-none absolute inset-x-8 bottom-4 h-7 rounded-full blur-md transition-opacity duration-500 group-hover:opacity-95"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(11,13,17,0.22) 0%, rgba(11,13,17,0.06) 58%, transparent 78%)',
          }}
        />

        <img
          src={car.imageUrl}
          alt={`${car.name} studio render`}
          referrerPolicy="no-referrer"
          className="relative z-10 h-full w-full object-contain object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />

        {/* Subtle Luxury Specular Light Sheen Sweep on Hover */}
        <div
          className="gallery-sheen pointer-events-none absolute inset-y-0 left-0 z-20 w-1/3"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.52) 50%, transparent 100%)',
          }}
        />
      </div>

      {/* Ultra-Minimal Footer: ONLY Car Name + Subtle Configure in 3D link */}
      <div className="flex items-center justify-between gap-4 border-t border-[#0B0D11]/[0.06] bg-white px-7 py-6">
        <h3 className="font-display text-[22px] font-semibold tracking-[-0.025em] text-[#0B0D11] transition-colors duration-200 group-hover:text-[#0B0D11]">
          {car.name}
        </h3>
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-[#0B0D11]/55 transition-colors duration-200 group-hover:text-[#C5A47E]">
          Configure in 3D
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
        </span>
      </div>
    </button>
  );
}

export function CarGallery({ onSelectCar }: Props) {
  const [activeCategory, setActiveCategory] = useState<CarCategory>('all');
  const { ref, visible } = useScrollReveal<HTMLElement>(0.08);

  const filteredModels = useMemo(() => {
    if (activeCategory === 'all') return ARENA_MODELS;
    return ARENA_MODELS.filter((car) => car.categories.includes(activeCategory));
  }, [activeCategory]);

  return (
    <section
      ref={ref}
      id="lineup"
      className={`reveal mx-auto max-w-[1440px] px-6 py-24 lg:px-10 lg:py-32 ${visible ? 'is-visible' : ''}`}
    >
      {/* Editorial Section Header + Monochrome Underline Filter Tabs */}
      <div className="flex flex-col justify-between gap-8 border-b border-[#0B0D11]/10 pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#C5A47E]">
            THE LINEUP <span className="mx-2 text-[#0B0D11]/20">·</span> 09 MODELS
          </p>
          <h2 className="font-display mt-3 text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[#0B0D11]">
            ARENA Gallery
          </h2>
        </div>

        {/* Sleek Underline Tabs */}
        <div
          className="flex flex-wrap items-center gap-6"
          role="tablist"
          aria-label="Filter models by category"
        >
          {CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(tab.id)}
                className={`relative whitespace-nowrap pb-2 text-[13px] font-semibold tracking-[0.01em] transition-colors duration-200 ${
                  active ? 'text-[#0B0D11]' : 'text-[#0B0D11]/45 hover:text-[#0B0D11]/80'
                }`}
              >
                {tab.label}
                <span
                  className={`absolute bottom-0 left-0 h-[1.5px] bg-[#0B0D11] transition-all duration-300 ease-out ${
                    active ? 'w-full' : 'w-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Museum-Grade Minimalist 3-Column Architectural Gallery */}
      <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
        {filteredModels.map((car, index) => (
          <GalleryCard
            key={car.id}
            car={car}
            index={index}
            visible={visible}
            onSelect={onSelectCar}
          />
        ))}
      </div>
    </section>
  );
}

import { useCallback, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { CarModel, PAINT_OPTIONS, PaintOption } from '../data/arenaCatalog';

export type SplitCompareMode = 'day-night' | 'paint';

interface Props {
  car: CarModel;
  primaryPaint: PaintOption;
}

/**
 * Calibrated CSS tint overlay for studio car photography so switching finishes in the
 * split wipe slider produces crisp, unmistakable metallic color shifts over pure white cyclorama.
 */
function getPaintFilterOverlay(paint: PaintOption): { color: string; opacity: number; filter: string } {
  switch (paint.id) {
    case 'sizzling-red':
      return { color: '#991B1B', opacity: 0.42, filter: 'contrast(1.06) saturate(1.15)' };
    case 'celestial-blue':
      return { color: '#1E3A8A', opacity: 0.4, filter: 'contrast(1.06) saturate(1.12)' };
    case 'magma-grey':
      return { color: '#374151', opacity: 0.36, filter: 'contrast(1.08) brightness(0.86) saturate(0.4)' };
    case 'splendid-silver':
      return { color: '#9CA3AF', opacity: 0.24, filter: 'contrast(1.05) brightness(0.98) saturate(0.25)' };
    default:
      return { color: '#F9F8F6', opacity: 0.08, filter: 'contrast(1.02) brightness(1.03)' };
  }
}

export function SplitCompareSlider({ car, primaryPaint }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [splitMode, setSplitMode] = useState<SplitCompareMode>('day-night');
  const [splitPct, setSplitPct] = useState(50);
  const [dragging, setDragging] = useState(false);

  const fallbackRight = PAINT_OPTIONS.find((p) => p.id !== primaryPaint.id) ?? PAINT_OPTIONS[1];
  const [secondaryPaintId, setSecondaryPaintId] = useState(fallbackRight.id);
  const secondaryPaint = PAINT_OPTIONS.find((p) => p.id === secondaryPaintId) ?? fallbackRight;

  const updateSplit = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(4, Math.min(96, raw)));
  }, []);

  const leftOverlay = getPaintFilterOverlay(primaryPaint);
  const rightOverlay = getPaintFilterOverlay(secondaryPaint);

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        if (dragging) updateSplit(e.clientX);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerLeave={() => setDragging(false)}
      className="relative h-full w-full select-none overflow-hidden bg-[#0B0D11]"
    >
      {/* RIGHT LAYER (Base Full Frame) */}
      <div className="absolute inset-0">
        {splitMode === 'day-night' ? (
          <div className="relative h-full w-full bg-[#090B10]">
            <img
              src={car.imageUrl}
              alt={`${car.name} Night LED Studio`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain object-center"
              style={{
                filter: 'brightness(0.46) contrast(1.24) saturate(0.85)',
              }}
            />
            {/* Dramatic Obsidian studio vignette */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 60%, rgba(197,164,126,0.14) 0%, rgba(9,11,16,0.6) 62%, rgba(5,6,8,0.88) 100%)',
              }}
            />
            {/* Glowing Bi-LED Headlamp & DRL projection beams */}
            <div
              className="pointer-events-none absolute left-[24%] top-[55%] h-20 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
              style={{ background: 'radial-gradient(circle, rgba(255,250,235,0.85) 0%, rgba(197,164,126,0.25) 55%, transparent 80%)' }}
            />
            <div
              className="pointer-events-none absolute left-[41%] top-[57%] h-24 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
              style={{ background: 'radial-gradient(circle, rgba(255,252,240,0.92) 0%, rgba(255,243,199,0.28) 55%, transparent 80%)' }}
            />
          </div>
        ) : (
          <div className="relative h-full w-full bg-[#F2F1EE]">
            <img
              src={car.imageUrl}
              alt={`${car.name} in ${secondaryPaint.name}`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain object-center"
              style={{ filter: rightOverlay.filter }}
            />
            <div
              className="pointer-events-none absolute inset-0 mix-blend-color"
              style={{ backgroundColor: rightOverlay.color, opacity: rightOverlay.opacity }}
            />
          </div>
        )}
      </div>

      {/* LEFT LAYER (Clipped by draggable splitPct) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
      >
        {splitMode === 'day-night' ? (
          <div className="relative h-full w-full bg-[#F6F5F1]">
            <img
              src={car.imageUrl}
              alt={`${car.name} Daylight Studio`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain object-center"
              style={{ filter: 'brightness(1.03) contrast(1.02)' }}
            />
          </div>
        ) : (
          <div className="relative h-full w-full bg-[#F2F1EE]">
            <img
              src={car.imageUrl}
              alt={`${car.name} in ${primaryPaint.name}`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="h-full w-full object-contain object-center"
              style={{ filter: leftOverlay.filter }}
            />
            <div
              className="pointer-events-none absolute inset-0 mix-blend-color"
              style={{ backgroundColor: leftOverlay.color, opacity: leftOverlay.opacity }}
            />
          </div>
        )}
      </div>

      {/* Vertical Wipe Divider Handle */}
      <div
        className="absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-[#C5A47E]"
        style={{ left: `${splitPct}%` }}
      >
        <button
          type="button"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateSplit(e.clientX);
          }}
          onPointerMove={(e) => {
            if (dragging) updateSplit(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          aria-label="Drag to compare finishes"
          className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-[#C5A47E] bg-[#0B0D11] text-[#F9F8F6] shadow-xl transition-transform hover:scale-105"
        >
          <MoveHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Top Corner Labels */}
      <div className="pointer-events-none absolute left-5 top-5 z-10 border border-white/15 bg-[#0B0D11]/88 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.06em] text-[#F9F8F6]">
        {splitMode === 'day-night' ? 'DAYLIGHT STUDIO' : primaryPaint.name.toUpperCase()}
      </div>

      <div className="absolute right-5 top-5 z-10 flex items-center gap-2 border border-white/15 bg-[#0B0D11]/88 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.06em] text-[#C5A47E]">
        <span>{splitMode === 'day-night' ? 'NIGHT BI-LED' : secondaryPaint.name.toUpperCase()}</span>
      </div>

      {/* Bottom Split Mode Switcher & Secondary Paint Picker */}
      <div className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 flex-wrap items-center justify-center gap-3 border border-white/15 bg-[#0B0D11]/94 px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSplitMode('day-night')}
            className={`whitespace-nowrap px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              splitMode === 'day-night' ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/60 hover:text-white'
            }`}
          >
            Day vs. Night LED
          </button>
          <button
            type="button"
            onClick={() => setSplitMode('paint')}
            className={`whitespace-nowrap px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              splitMode === 'paint' ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/60 hover:text-white'
            }`}
          >
            Compare Two Paints
          </button>
        </div>

        {splitMode === 'paint' && (
          <div className="flex items-center gap-1.5 border-l border-white/15 pl-3">
            <span className="font-mono text-[10px] text-white/45">RIGHT:</span>
            {PAINT_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                title={p.name}
                onClick={() => setSecondaryPaintId(p.id)}
                className={`h-4 w-4 rounded-full border transition-transform ${
                  p.id === secondaryPaintId ? 'scale-125 border-[#C5A47E]' : 'border-white/30'
                }`}
                style={{ backgroundColor: p.hex }}
                aria-label={`Compare with ${p.name}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

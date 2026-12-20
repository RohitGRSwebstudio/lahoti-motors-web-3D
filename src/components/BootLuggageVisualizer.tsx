import { useMemo, useState } from 'react';
import { Briefcase, Luggage, RotateCcw } from 'lucide-react';
import { getBootCapacities } from '../utils/yardStock';

interface Props {
  modelId: string;
  modelName: string;
}

const LARGE_SUITCASE_L = 75;
const CABIN_BAG_L = 35;

export function BootLuggageVisualizer({ modelId, modelName }: Props) {
  const cap = useMemo(() => getBootCapacities(modelId), [modelId]);
  const [folded, setFolded] = useState(false);
  const [largeCount, setLargeCount] = useState(2);
  const [cabinCount, setCabinCount] = useState(2);

  const totalL = folded && cap.canFold ? cap.foldedL : cap.standardL;
  const usedL = largeCount * LARGE_SUITCASE_L + cabinCount * CABIN_BAG_L;
  const remainingL = Math.max(0, totalL - usedL);
  const fillPct = Math.min(100, Math.round((usedL / totalL) * 100));

  const addLarge = () => {
    if (usedL + LARGE_SUITCASE_L <= totalL) setLargeCount((c) => c + 1);
  };
  const addCabin = () => {
    if (usedL + CABIN_BAG_L <= totalL) setCabinCount((c) => c + 1);
  };
  const autoFill = () => {
    const maxLarge = Math.floor(totalL / LARGE_SUITCASE_L);
    const chosenLarge = Math.max(0, maxLarge - (totalL > 500 ? 1 : 0));
    const rem = totalL - chosenLarge * LARGE_SUITCASE_L;
    const chosenCabin = Math.floor(rem / CABIN_BAG_L);
    setLargeCount(chosenLarge);
    setCabinCount(chosenCabin);
  };
  const clearAll = () => {
    setLargeCount(0);
    setCabinCount(0);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[10px] tracking-[0.1em] text-[#C5A47E]">
            {modelName.toUpperCase()} BOOT · {totalL} L
          </p>
          <p className="text-[11px] text-white/55">
            {remainingL} L remaining ({fillPct}% packed)
          </p>
        </div>

        {cap.canFold && (
          <div className="flex border border-white/15 p-0.5">
            <button
              type="button"
              onClick={() => {
                setFolded(false);
                // Clamp bags down if shrinking
                let l = largeCount;
                let c = cabinCount;
                while (l * LARGE_SUITCASE_L + c * CABIN_BAG_L > cap.standardL && c > 0) c--;
                while (l * LARGE_SUITCASE_L + c * CABIN_BAG_L > cap.standardL && l > 0) l--;
                setLargeCount(l);
                setCabinCount(c);
              }}
              className={`px-2 py-1 text-[10px] font-medium ${!folded ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/55'}`}
            >
              Std
            </button>
            <button
              type="button"
              onClick={() => setFolded(true)}
              className={`px-2 py-1 text-[10px] font-medium ${folded ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/55'}`}
            >
              60:40 Fold
            </button>
          </div>
        )}
      </div>

      {/* Animated Luggage Bay Visualization */}
      <div className="relative flex min-h-[82px] flex-wrap content-start items-end gap-1.5 border border-white/15 bg-[#080A0E] p-2.5">
        {Array.from({ length: largeCount }).map((_, i) => (
          <div
            key={`l-${i}`}
            className="animate-stagger-in flex h-12 w-10 flex-col items-center justify-center border border-[#C5A47E]/60 bg-[#C5A47E]/25 text-[#F9F8F6]"
            title="Large Suitcase (75L)"
          >
            <Luggage className="h-4 w-4 text-[#C5A47E]" />
            <span className="font-mono text-[8px]">75L</span>
          </div>
        ))}
        {Array.from({ length: cabinCount }).map((_, i) => (
          <div
            key={`c-${i}`}
            className="animate-stagger-in flex h-9 w-8 flex-col items-center justify-center border border-white/30 bg-white/10 text-white"
            title="Cabin Bag (35L)"
          >
            <Briefcase className="h-3.5 w-3.5 text-white/80" />
            <span className="font-mono text-[8px]">35L</span>
          </div>
        ))}
        {largeCount === 0 && cabinCount === 0 && (
          <p className="self-center py-3 text-[11px] text-white/35">Tap buttons below to pack luggage</p>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={addLarge}
          disabled={usedL + LARGE_SUITCASE_L > totalL}
          className="border border-white/15 bg-white/5 px-2.5 py-1.5 text-[10px] font-medium text-white transition-colors hover:border-[#C5A47E] disabled:opacity-30"
        >
          + Suitcase (75L)
        </button>
        <button
          type="button"
          onClick={addCabin}
          disabled={usedL + CABIN_BAG_L > totalL}
          className="border border-white/15 bg-white/5 px-2.5 py-1.5 text-[10px] font-medium text-white transition-colors hover:border-[#C5A47E] disabled:opacity-30"
        >
          + Cabin Bag (35L)
        </button>
        <button
          type="button"
          onClick={autoFill}
          className="bg-[#C5A47E] px-2.5 py-1.5 text-[10px] font-semibold text-[#0B0D11]"
        >
          Max Fit
        </button>
        <button
          type="button"
          onClick={clearAll}
          aria-label="Clear luggage"
          className="border border-white/10 p-1.5 text-white/55 hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

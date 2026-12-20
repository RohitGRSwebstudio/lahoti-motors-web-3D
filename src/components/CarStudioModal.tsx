import { useEffect, useMemo, useState } from 'react';
import {
  X,
  Rotate3d,
  Cpu,
  Armchair,
  ShieldCheck,
  Lightbulb,
  Power,
  Copy,
  Check,
  Printer,
  MessageCircle,
  Gauge,
  Wind,
  SlidersHorizontal,
  Truck,
  Bookmark,
  BookmarkCheck,
  Layers,
} from 'lucide-react';
import {
  ALLOY_OPTIONS,
  AlloyStyleId,
  calculateKarnatakaOnRoad,
  CarModel,
  DEALERSHIP_INFO,
  GENUINE_ACCESSORIES,
  PAINT_OPTIONS,
} from '../data/arenaCatalog';
import { buildWhatsAppQuoteUrl, calculateMonthlyEMI, formatINR, generateBuildCode } from '../utils/format';
import { playEngineStartSound, playGearShiftClick, stopEngineSound } from '../utils/audio';
import { GarageBuild, MAX_SAVED_BUILDS, saveQuote, TradeInEstimate } from '../utils/storage';
import { getBidarYardStock } from '../utils/yardStock';
import { Car3DStudioCanvas, StudioBackdrop, StudioMode } from './Car3DStudioCanvas';
import { SplitCompareSlider } from './SplitCompareSlider';
import { SmartPlayInfotainment } from './SmartPlayInfotainment';
import { BootLuggageVisualizer } from './BootLuggageVisualizer';

interface Props {
  car: CarModel;
  tradeIn: TradeInEstimate | null;
  garageBuilds: GarageBuild[];
  initialBuild?: GarageBuild | null;
  onSaveBuild: (build: GarageBuild) => { saved: boolean; reason?: 'duplicate' | 'full' };
  onOpenGarage: () => void;
  onClose: () => void;
  onBookTestDrive: (carName: string) => void;
}

const MODE_TABS: { id: StudioMode; label: string; icon: typeof Rotate3d }[] = [
  { id: 'exterior', label: 'Exterior 360°', icon: Rotate3d },
  { id: 'engine', label: 'Engine X-Ray', icon: Cpu },
  { id: 'interior', label: 'Interior & Gears', icon: Armchair },
  { id: 'safety', label: 'Chassis & Safety', icon: ShieldCheck },
];

export function CarStudioModal({
  car,
  tradeIn,
  garageBuilds,
  initialBuild,
  onSaveBuild,
  onOpenGarage,
  onClose,
  onBookTestDrive,
}: Props) {
  const [variantId, setVariantId] = useState(
    initialBuild && initialBuild.modelId === car.id
      ? initialBuild.variantId
      : car.variants[1]?.id ?? car.variants[0].id
  );
  const [paintId, setPaintId] = useState(
    initialBuild && initialBuild.modelId === car.id ? initialBuild.paintId : car.defaultPaintId
  );
  const [alloyStyle, setAlloyStyle] = useState<AlloyStyleId>(
    initialBuild && initialBuild.modelId === car.id ? initialBuild.alloyStyle : 'machined'
  );
  const [backdrop, setBackdrop] = useState<StudioBackdrop>('obsidian');
  const [stageView, setStageView] = useState<'3d' | 'split'>('3d');
  const [mode, setMode] = useState<StudioMode>('exterior');

  const [drlOn, setDrlOn] = useState(true);
  const [headlampsOn, setHeadlampsOn] = useState(true);
  const [indicatorsOn, setIndicatorsOn] = useState(false);
  const [engineRunning, setEngineRunning] = useState(false);
  const [rpm, setRpm] = useState(0);

  const [gearMode, setGearMode] = useState<'manual' | 'auto'>('manual');
  const [selectedGear, setSelectedGear] = useState('N');
  const [activeInteriorPin, setActiveInteriorPin] = useState<'gears' | 'seats' | 'screen' | 'ac' | 'boot'>('gears');

  const [selectedAccessories, setSelectedAccessories] = useState<string[]>([]);
  const [includeExchange, setIncludeExchange] = useState(true);
  const [includeCorporate, setIncludeCorporate] = useState(false);
  const [applyTradeInValue, setApplyTradeInValue] = useState(Boolean(tradeIn));

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedQuote, setCopiedQuote] = useState(false);
  const [quoteSavedToast, setQuoteSavedToast] = useState(false);
  const [garageFeedback, setGarageFeedback] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      stopEngineSound();
    };
  }, [onClose]);

  const variant = useMemo(() => car.variants.find((v) => v.id === variantId) ?? car.variants[0], [car, variantId]);
  const paint = useMemo(() => PAINT_OPTIONS.find((p) => p.id === paintId) ?? PAINT_OPTIONS[0], [paintId]);
  const alloy = useMemo(() => ALLOY_OPTIONS.find((a) => a.id === alloyStyle) ?? ALLOY_OPTIONS[0], [alloyStyle]);

  const accessoriesTotal = useMemo(
    () =>
      GENUINE_ACCESSORIES.filter((a) => selectedAccessories.includes(a.id)).reduce((acc, item) => acc + item.price, 0),
    [selectedAccessories]
  );
  const selectedAccessoryNames = useMemo(
    () => GENUINE_ACCESSORIES.filter((a) => selectedAccessories.includes(a.id)).map((a) => a.name),
    [selectedAccessories]
  );

  const pricing = useMemo(
    () =>
      calculateKarnatakaOnRoad({
        exShowroom: variant.exShowroom,
        accessoriesTotal,
        includeExchangeBonus: includeExchange,
        exchangeBonusAmount: car.exchangeBonus,
        includeCorporate,
        corporateDiscountAmount: car.corporateDiscount,
        tradeInValue: applyTradeInValue && tradeIn ? tradeIn.recommendedValue : 0,
      }),
    [variant, accessoriesTotal, includeExchange, car.exchangeBonus, includeCorporate, car.corporateDiscount, applyTradeInValue, tradeIn]
  );

  const buildCode = useMemo(
    () => generateBuildCode(car.code, variant.code, paint.code, alloyStyle),
    [car.code, variant.code, paint.code, alloyStyle]
  );

  const yardStock = useMemo(
    () => getBidarYardStock(car.id, variant.id, paint.id),
    [car.id, variant.id, paint.id]
  );

  const isBuildSaved = useMemo(
    () => garageBuilds.some((b) => b.buildCode === buildCode),
    [garageBuilds, buildCode]
  );

  const monthlyEmi = useMemo(
    () => calculateMonthlyEMI(Math.round(pricing.netOnRoad * 0.8), 8.9, 5),
    [pricing.netOnRoad]
  );

  const whatsappUrl = useMemo(
    () =>
      buildWhatsAppQuoteUrl({
        modelName: car.name,
        variantName: variant.name,
        paintName: paint.name,
        alloyName: alloy.name,
        buildCode,
        onRoadPrice: pricing.netOnRoad,
        accessories: selectedAccessoryNames,
        exchangeIncluded: includeExchange,
        corporateIncluded: includeCorporate,
      }),
    [car.name, variant.name, paint.name, alloy.name, buildCode, pricing.netOnRoad, selectedAccessoryNames, includeExchange, includeCorporate]
  );

  const toggleEngine = () => {
    if (engineRunning) {
      stopEngineSound();
      setEngineRunning(false);
      setRpm(0);
      return;
    }
    playEngineStartSound(car.cylinders);
    setEngineRunning(true);
    setRpm(4200);
    setTimeout(() => setRpm(2100), 420);
    setTimeout(() => setRpm(860), 980);
  };

  const toggleAccessory = (id: string) => {
    setSelectedAccessories((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const copyBuildCode = () => {
    navigator.clipboard?.writeText(buildCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const copyQuoteText = () => {
    const summary = `${car.name} (${variant.name}) | ${paint.name} | Build Code: ${buildCode} | Bidar On-Road: ${formatINR(pricing.netOnRoad)} | Lahoti Motors Bidar (${DEALERSHIP_INFO.salesPhone})`;
    navigator.clipboard?.writeText(summary).catch(() => {});
    setCopiedQuote(true);
    setTimeout(() => setCopiedQuote(false), 1800);
  };

  const handlePrintQuote = () => {
    saveQuote({
      id: `${Date.now()}`,
      buildCode,
      modelId: car.id,
      modelName: car.name,
      variantName: variant.name,
      paintName: paint.name,
      alloyName: alloy.name,
      accessories: selectedAccessoryNames,
      netOnRoad: pricing.netOnRoad,
      createdAt: new Date().toLocaleDateString('en-IN'),
    });
    setQuoteSavedToast(true);
    setTimeout(() => setQuoteSavedToast(false), 2600);
    window.print();
  };

  const handleGearSelect = (g: string) => {
    playGearShiftClick();
    setSelectedGear(g);
  };

  const handleSaveToGarage = () => {
    if (isBuildSaved) {
      onOpenGarage();
      return;
    }
    const result = onSaveBuild({
      id: `${Date.now()}`,
      buildCode,
      modelId: car.id,
      modelName: car.name,
      variantId: variant.id,
      variantName: variant.name,
      paintId: paint.id,
      paintName: paint.name,
      paintHex: paint.hex,
      alloyStyle,
      alloyName: alloy.name,
      imageUrl: car.imageUrl,
      accessories: selectedAccessoryNames,
      netOnRoad: pricing.netOnRoad,
      yardStatus: yardStock.timeline,
      createdAt: new Date().toLocaleDateString('en-IN'),
    });
    if (result.saved) {
      setGarageFeedback('Saved to My Garage.');
    } else if (result.reason === 'full') {
      setGarageFeedback(`Garage full (${MAX_SAVED_BUILDS}/${MAX_SAVED_BUILDS}). Open Garage to swap one.`);
    } else {
      setGarageFeedback('This build is already in your Garage.');
    }
    setTimeout(() => setGarageFeedback(null), 2800);
  };

  const dynamicHighlights = [
    {
      label: 'Certified Mileage',
      value: variant.mileage,
      detail: car.cngMileageNum ? `${car.cngMileageNum} km/kg S-CNG available` : 'ARAI certified figure',
    },
    {
      label: 'Engine & Power',
      value: variant.engineLabel,
      detail: `${car.maxPower.split('@')[0].trim()} · ${car.peakTorque.split('@')[0].trim()}`,
    },
    {
      label: 'Safety & Build',
      value: `${car.airbags} Airbags`,
      detail: `${car.safetyRating} · HEARTECT`,
    },
    {
      label: 'Space & Comfort',
      value: `${car.seats}-Seater · ${car.bootSpace.split(' ')[0]} ${car.bootSpace.split(' ')[1]}`,
      detail: car.rearAc ? 'Rear AC Vents Included' : `${car.groundClearance} Clearance`,
    },
    {
      label: 'Monthly EMI',
      value: `${formatINR(monthlyEmi)}/mo`,
      detail: '20% down · 5 yrs · 8.9%',
    },
  ];

  return (
    <div
      className="print-modal-root obsidian-scroll animate-backdrop-fade fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#050608]/88 p-0 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${car.name} 3D and X-Ray Studio`}
    >
      {/* Printable Official Quote Sheet */}
      <div className="print-only print-quote-sheet mx-auto bg-white text-[#0B0D11]">
        <div className="flex items-start justify-between border-b-2 border-[#0B0D11] pb-5">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-[0.12em]">LAHOTI MOTORS</h1>
            <p className="text-sm text-[#4B5563]">Authorised Maruti Suzuki ARENA Dealership</p>
            <p className="mt-1 text-xs text-[#4B5563]">
              {DEALERSHIP_INFO.addressLine1}, {DEALERSHIP_INFO.addressLine2}, {DEALERSHIP_INFO.city}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A47E]">Official Quote Summary</p>
            <p className="font-mono mt-1 text-base font-bold">{buildCode}</p>
            <p className="text-xs text-[#4B5563]">Date: {new Date().toLocaleDateString('en-IN')}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-xs text-[#4B5563]">Vehicle Model</p><p className="font-semibold">{car.name} — {variant.name}</p></div>
          <div><p className="text-xs text-[#4B5563]">Paint &amp; Wheels</p><p className="font-semibold">{paint.name} · {alloy.name}</p></div>
          <div><p className="text-xs text-[#4B5563]">Powertrain</p><p className="font-semibold">{variant.engineLabel} · {variant.transmission}</p></div>
          <div><p className="text-xs text-[#4B5563]">Mileage</p><p className="font-semibold">{variant.mileage}</p></div>
        </div>
        <table className="mt-6 w-full border-t border-[#E5E2DC] text-sm">
          <tbody className="divide-y divide-[#E5E2DC]">
            <tr><td className="py-2.5">Ex-Showroom Price</td><td className="py-2.5 text-right font-mono tabular-nums">{formatINR(pricing.exShowroom)}</td></tr>
            <tr><td className="py-2.5">Karnataka Road Tax &amp; Registration (KA-38, ~{pricing.rtoRatePercent}%)</td><td className="py-2.5 text-right font-mono tabular-nums">{formatINR(pricing.rtoCharges)}</td></tr>
            <tr><td className="py-2.5">Comprehensive Insurance Estimate</td><td className="py-2.5 text-right font-mono tabular-nums">{formatINR(pricing.insurance)}</td></tr>
            <tr><td className="py-2.5">FASTag &amp; Handling</td><td className="py-2.5 text-right font-mono tabular-nums">{formatINR(pricing.fastagAndMisc)}</td></tr>
            {accessoriesTotal > 0 && (
              <tr><td className="py-2.5">Genuine Accessories ({selectedAccessoryNames.join(', ')})</td><td className="py-2.5 text-right font-mono tabular-nums">{formatINR(accessoriesTotal)}</td></tr>
            )}
            {pricing.exchangeSavings > 0 && (
              <tr><td className="py-2.5">Exchange Bonus</td><td className="py-2.5 text-right font-mono tabular-nums">− {formatINR(pricing.exchangeSavings)}</td></tr>
            )}
            {pricing.corporateSavings > 0 && (
              <tr><td className="py-2.5">Corporate / CSD Discount</td><td className="py-2.5 text-right font-mono tabular-nums">− {formatINR(pricing.corporateSavings)}</td></tr>
            )}
            <tr className="font-bold"><td className="py-3 text-base">Indicative Bidar On-Road Price</td><td className="py-3 text-right font-mono text-lg tabular-nums">{formatINR(pricing.netOnRoad)}</td></tr>
          </tbody>
        </table>
        <p className="mt-6 text-xs text-[#4B5563]">
          *Indicative estimate for Bidar (Karnataka). Final invoice depends on exact government tax notifications and scheme validity. Contact Lahoti Motors: {DEALERSHIP_INFO.salesPhone}.
        </p>
      </div>

      {/* Flagship Dark-Obsidian Studio Shell */}
      <div className="no-print animate-modal-spring relative w-full max-w-[1320px] border border-white/10 bg-[#0B0D11] text-[#F9F8F6] shadow-2xl">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4 sm:px-8">
          <div className="flex min-w-0 items-baseline gap-4">
            <h2 className="font-display truncate text-[22px] font-bold tracking-[-0.025em] text-[#F9F8F6]">
              {car.name}
            </h2>
            <span className="hidden font-mono text-[11px] tracking-[0.12em] text-[#C5A47E] sm:inline">
              {car.segment.toUpperCase()}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-white/15 text-[#F9F8F6] transition-colors hover:border-[#C5A47E] hover:text-[#C5A47E]"
            aria-label="Close studio"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Studio Control Strip: Variants, Paint Swatches, Alloy & Stage Backdrop */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#101319] px-6 py-3.5 sm:px-8">
          <div className="flex flex-wrap items-center gap-1.5">
            {car.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariantId(v.id)}
                className={`whitespace-nowrap px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                  v.id === variantId
                    ? 'bg-[#F9F8F6] text-[#0B0D11]'
                    : 'border border-white/10 text-white/65 hover:border-white/30 hover:text-white'
                }`}
              >
                {v.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2" aria-label="Paint swatches">
              {PAINT_OPTIONS.map((p) => {
                const active = p.id === paintId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    title={p.name}
                    onClick={() => setPaintId(p.id)}
                    className={`h-5 w-5 rounded-full border transition-transform duration-150 ${
                      active ? 'scale-125 border-[#C5A47E] ring-2 ring-[#C5A47E]/40' : 'border-white/25 hover:scale-110'
                    }`}
                    style={{ backgroundColor: p.hex }}
                    aria-label={p.name}
                  />
                );
              })}
            </div>

            <div className="flex items-center border border-white/10 p-0.5">
              {ALLOY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAlloyStyle(opt.id)}
                  className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    alloyStyle === opt.id ? 'bg-white/15 text-white' : 'text-white/50 hover:text-white'
                  }`}
                >
                  {opt.id === 'machined' ? 'Machined' : 'Matte Black'}
                </button>
              ))}
            </div>

            <div className="flex items-center border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setStageView('3d')}
                className={`flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  stageView === '3d' ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/50 hover:text-white'
                }`}
              >
                <Rotate3d className="h-3 w-3" />
                3D Orbit
              </button>
              <button
                type="button"
                onClick={() => setStageView('split')}
                className={`flex items-center gap-1.5 whitespace-nowrap px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  stageView === 'split' ? 'bg-[#C5A47E] text-[#0B0D11]' : 'text-white/50 hover:text-white'
                }`}
              >
                <SlidersHorizontal className="h-3 w-3" />
                Split Compare
              </button>
            </div>

            {stageView === '3d' && (
              <div className="flex items-center border border-white/10 p-0.5">
                <button
                  type="button"
                  onClick={() => setBackdrop('obsidian')}
                  className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    backdrop === 'obsidian' ? 'bg-[#C5A47E] text-[#0B0D11]' : 'text-white/50 hover:text-white'
                  }`}
                >
                  Dark Studio
                </button>
                <button
                  type="button"
                  onClick={() => setBackdrop('alabaster')}
                  className={`whitespace-nowrap px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    backdrop === 'alabaster' ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/50 hover:text-white'
                  }`}
                >
                  Alabaster
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Dark-Obsidian 3D / X-Ray / Split-Compare Viewport */}
        <div
          className={`relative h-[400px] w-full sm:h-[470px] lg:h-[520px] ${
            backdrop === 'obsidian' || stageView === 'split' ? 'bg-[#0B0D11]' : 'bg-[#F2F0EA]'
          }`}
        >
          {stageView === 'split' ? (
            <SplitCompareSlider car={car} primaryPaint={paint} />
          ) : (
            <>
              <Car3DStudioCanvas
                car={car}
                paint={paint}
                alloyStyle={alloyStyle}
                backdrop={backdrop}
                mode={mode}
                drlOn={drlOn}
                headlampsOn={headlampsOn}
                indicatorsOn={indicatorsOn}
                engineRunning={engineRunning}
                gearMode={gearMode}
                onHotspotSelect={(m) => setMode(m)}
              />

          {/* Engine Start / Stop + RPM Readout */}
          <div className="absolute left-5 top-5 z-10 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={toggleEngine}
              className={`flex items-center gap-2 border px-4 py-2 text-[11px] font-semibold tracking-[0.1em] transition-colors ${
                engineRunning
                  ? 'border-[#C5A47E] bg-[#C5A47E] text-[#0B0D11]'
                  : 'border-white/25 bg-[#0B0D11]/90 text-[#F9F8F6] hover:border-[#C5A47E]'
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              {engineRunning ? 'ENGINE STOP' : 'ENGINE START'}
            </button>

            {engineRunning && (
              <div className="flex items-center gap-2 border border-[#C5A47E]/40 bg-[#0B0D11]/92 px-3.5 py-2 font-mono text-[11px] tabular-nums text-[#C5A47E]">
                <Gauge className="h-3.5 w-3.5" />
                <span>{rpm} RPM</span>
              </div>
            )}
          </div>

          {/* Lighting Simulator */}
          <div className="absolute right-5 top-5 z-10 flex items-center gap-1 border border-white/15 bg-[#0B0D11]/90 p-1">
            <button
              type="button"
              onClick={() => setDrlOn((v) => !v)}
              className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[11px] font-medium transition-colors ${
                drlOn ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/60 hover:text-white'
              }`}
            >
              <Lightbulb className="h-3 w-3" />
              DRLs
            </button>
            <button
              type="button"
              onClick={() => setHeadlampsOn((v) => !v)}
              className={`whitespace-nowrap px-3 py-1.5 text-[11px] font-medium transition-colors ${
                headlampsOn ? 'bg-[#C5A47E] text-[#0B0D11]' : 'text-white/60 hover:text-white'
              }`}
            >
              Bi-LED
            </button>
            <button
              type="button"
              onClick={() => setIndicatorsOn((v) => !v)}
              className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 text-[11px] font-medium transition-colors ${
                indicatorsOn ? 'bg-[#D97706] text-white' : 'text-white/60 hover:text-white'
              }`}
            >
              {indicatorsOn && <span className="animate-indicator h-1.5 w-1.5 rounded-full bg-white" />}
              Indicators
            </button>
          </div>

          {/* Engineering Context Panels */}
          {mode === 'engine' && (
            <div className="absolute bottom-16 left-5 z-10 max-w-xs border border-white/15 bg-[#0B0D11]/94 p-5">
              <p className="font-mono text-[10px] font-medium tracking-[0.12em] text-[#C5A47E]">
                {car.hybridSupport ? 'K-SERIES · SMART HYBRID ISG' : 'POWERTRAIN X-RAY CUTAWAY'}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2.5 text-[12px]">
                <div><span className="text-white/45">Displacement</span><p className="font-mono mt-0.5 text-white">{car.displacement}</p></div>
                <div><span className="text-white/45">Cylinders</span><p className="font-mono mt-0.5 text-white">{car.cylinders}-Cyl</p></div>
                <div><span className="text-white/45">Max Power</span><p className="mt-0.5 font-medium text-white">{car.maxPower.split('@')[0]}</p></div>
                <div><span className="text-white/45">Peak Torque</span><p className="mt-0.5 font-medium text-white">{car.peakTorque.split('@')[0]}</p></div>
              </div>
              {car.hybridSupport && (
                <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] leading-relaxed text-white/60">
                  Regenerative braking replenishes the Li-Ion battery to assist acceleration and idle start-stop.
                </p>
              )}
            </div>
          )}

          {mode === 'interior' && (
            <div className="absolute bottom-16 left-5 right-5 z-10 flex flex-col gap-3 border border-white/15 bg-[#0B0D11]/95 p-5 sm:right-auto sm:w-[420px]">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] tracking-[0.12em] text-[#C5A47E]">INTERIOR, SCREEN &amp; SPACE</p>
                <div className="flex border border-white/15 p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      playGearShiftClick();
                      setGearMode('manual');
                      setSelectedGear('1');
                    }}
                    className={`px-2.5 py-0.5 text-[10px] font-medium ${gearMode === 'manual' ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/55'}`}
                  >
                    5-Spd MT
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playGearShiftClick();
                      setGearMode('auto');
                      setSelectedGear('D');
                    }}
                    className={`px-2.5 py-0.5 text-[10px] font-medium ${gearMode === 'auto' ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/55'}`}
                  >
                    AT / AGS
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-1 text-[11px] font-medium">
                {(['gears', 'seats', 'screen', 'ac', 'boot'] as const).map((pin) => (
                  <button
                    key={pin}
                    type="button"
                    onClick={() => setActiveInteriorPin(pin)}
                    className={`py-1.5 transition-colors ${
                      activeInteriorPin === pin ? 'bg-[#C5A47E] text-[#0B0D11]' : 'bg-white/5 text-white/60 hover:text-white'
                    }`}
                  >
                    {pin === 'gears' ? 'Gears' : pin === 'seats' ? 'Seats' : pin === 'screen' ? 'Screen' : pin === 'ac' ? 'AC' : 'Boot'}
                  </button>
                ))}
              </div>

              {activeInteriorPin === 'gears' && (
                <div className="flex items-center justify-between gap-2 bg-white/[0.04] px-3 py-2.5">
                  <span className="text-[11px] text-white/55">Shift Gate</span>
                  <div className="flex items-center gap-1.5">
                    {(gearMode === 'manual' ? ['1', '2', '3', '4', '5', 'R'] : ['P', 'R', 'N', 'D', 'M']).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleGearSelect(g)}
                        className={`h-7 w-7 font-mono text-[12px] font-semibold transition-colors ${
                          selectedGear === g ? 'bg-[#C5A47E] text-[#0B0D11]' : 'border border-white/15 bg-transparent text-white/75'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {activeInteriorPin === 'seats' && (
                <p className="text-[12px] leading-relaxed text-white/70">
                  <strong className="text-white">{car.interiorTheme}.</strong> Ergonomic {car.seats}-seater cabin with {car.bootSpace} luggage volume.
                </p>
              )}
              {activeInteriorPin === 'screen' && (
                <SmartPlayInfotainment car={car} />
              )}
              {activeInteriorPin === 'ac' && (
                <p className="flex items-start gap-2 text-[12px] leading-relaxed text-white/70">
                  <Wind className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A47E]" />
                  <span><strong className="text-white">{car.climateControl}.</strong> {car.rearAc ? 'Dedicated rear AC vents calibrated for Bidar summers.' : 'Fast-cooling high-output front blower.'}</span>
                </p>
              )}
              {activeInteriorPin === 'boot' && (
                <BootLuggageVisualizer modelId={car.id} modelName={car.name} />
              )}
            </div>
          )}

          {mode === 'safety' && (
            <div className="absolute bottom-16 left-5 z-10 max-w-xs border border-white/15 bg-[#0B0D11]/94 p-5">
              <p className="font-mono text-[10px] tracking-[0.12em] text-[#C5A47E]">HEARTECT ARCHITECTURE</p>
              <ul className="mt-3 space-y-1.5 text-[12px] text-white/80">
                {car.safetyFeatures.map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-[#C5A47E]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Unified Mode Dock */}
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center border border-white/15 bg-[#0B0D11]/94 p-1">
            {MODE_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`flex items-center gap-2 whitespace-nowrap px-3.5 py-2 text-[12px] font-medium transition-colors sm:px-5 ${
                    active ? 'bg-[#F9F8F6] text-[#0B0D11]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
            </>
          )}
        </div>

        {/* Staggered Reveal Below Car: Name, Bidar Price, Build Code + 5 Highlights + Configurator */}
        <div className="space-y-10 p-6 sm:p-10">
          <div className="animate-stagger-in flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[13px] text-white/55">
                {variant.name} <span className="mx-2 text-white/20">·</span>
                {paint.name} <span className="mx-2 text-white/20">·</span>
                {alloy.name}
              </p>
              <h3 className="font-display mt-1.5 text-[32px] font-bold tracking-[-0.03em] text-[#F9F8F6]">
                {car.name}
              </h3>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={copyBuildCode}
                  className="inline-flex items-center gap-2.5 border border-white/15 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[12px] tracking-[0.04em] text-[#C5A47E] transition-colors hover:border-[#C5A47E]"
                >
                  <span>BUILD {buildCode}</span>
                  {copiedCode ? <Check className="h-3.5 w-3.5 text-white" /> : <Copy className="h-3.5 w-3.5 text-white/55" />}
                </button>

                <div
                  className={`inline-flex items-center gap-2 border px-3.5 py-1.5 font-mono text-[11px] tracking-[0.04em] ${
                    yardStock.status === 'in-stock'
                      ? 'border-[#C5A47E]/50 bg-[#C5A47E]/10 text-[#F9F8F6]'
                      : yardStock.status === 'limited'
                        ? 'border-white/20 bg-white/[0.04] text-white/85'
                        : 'border-white/15 bg-white/[0.02] text-white/65'
                  }`}
                >
                  <Truck className="h-3.5 w-3.5 text-[#C5A47E]" />
                  <span>
                    {yardStock.headline} · <strong className="text-[#C5A47E]">{yardStock.timeline}</strong> · {yardStock.unitsText}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-left md:text-right">
              <p className="font-mono text-[11px] tracking-[0.12em] text-white/45">INDICATIVE BIDAR ON-ROAD</p>
              <p className="font-mono mt-1 text-[34px] font-semibold leading-none tabular-nums text-[#F9F8F6]">
                {formatINR(pricing.netOnRoad)}
              </p>
              <p className="mt-2 font-mono text-[12px] tabular-nums text-white/50">
                Ex-Showroom {formatINR(pricing.exShowroom)} · Est. {formatINR(monthlyEmi)}/mo
              </p>
            </div>
          </div>

          {/* 5 Buyer Decision Highlights Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {dynamicHighlights.map((item, idx) => (
              <div
                key={item.label}
                className="animate-stagger-in border border-white/10 bg-[#12151C] p-5"
                style={{ animationDelay: `${(idx + 1) * 70}ms` }}
              >
                <p className="font-mono text-[10px] tracking-[0.1em] text-[#C5A47E]">{item.label.toUpperCase()}</p>
                <p className="font-display mt-2 text-[17px] font-semibold tabular-nums text-[#F9F8F6]">
                  {item.value}
                </p>
                <p className="mt-1 text-[12px] text-white/50">{item.detail}</p>
              </div>
            ))}
          </div>

          {/* Configurator Split */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-7 lg:col-span-7">
              <div>
                <h4 className="font-display text-[17px] font-semibold text-[#F9F8F6]">Genuine Accessories</h4>
                <p className="mt-1 text-[13px] text-white/50">
                  Factory-approved Maruti Suzuki accessories fitted at Pratap Nagar, Bidar.
                </p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {GENUINE_ACCESSORIES.map((acc) => {
                    const checked = selectedAccessories.includes(acc.id);
                    return (
                      <label
                        key={acc.id}
                        className={`flex cursor-pointer items-start justify-between gap-3 border p-4 transition-colors ${
                          checked ? 'border-[#C5A47E] bg-[#C5A47E]/10' : 'border-white/10 bg-[#12151C] hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAccessory(acc.id)}
                            className="mt-1 h-4 w-4 accent-[#C5A47E]"
                          />
                          <div>
                            <p className="text-[13px] font-medium text-[#F9F8F6]">{acc.name}</p>
                            <p className="mt-0.5 text-[12px] text-white/45">{acc.description}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[12px] tabular-nums text-[#C5A47E]">
                          +{formatINR(acc.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="font-display text-[17px] font-semibold text-[#F9F8F6]">Exchange &amp; Benefits</h4>
                <label className="flex cursor-pointer items-center justify-between border border-white/10 bg-[#12151C] px-4 py-3.5">
                  <span className="flex items-center gap-3 text-[13px] text-white/85">
                    <input
                      type="checkbox"
                      checked={includeExchange}
                      onChange={(e) => setIncludeExchange(e.target.checked)}
                      className="h-4 w-4 accent-[#C5A47E]"
                    />
                    Old Car Exchange Bonus (True Value)
                  </span>
                  <span className="font-mono text-[13px] tabular-nums text-[#C5A47E]">
                    − {formatINR(car.exchangeBonus)}
                  </span>
                </label>

                <label className="flex cursor-pointer items-center justify-between border border-white/10 bg-[#12151C] px-4 py-3.5">
                  <span className="flex items-center gap-3 text-[13px] text-white/85">
                    <input
                      type="checkbox"
                      checked={includeCorporate}
                      onChange={(e) => setIncludeCorporate(e.target.checked)}
                      className="h-4 w-4 accent-[#C5A47E]"
                    />
                    Corporate / CSD Benefit Estimate
                  </span>
                  <span className="font-mono text-[13px] tabular-nums text-[#C5A47E]">
                    − {formatINR(car.corporateDiscount)}
                  </span>
                </label>

                {tradeIn && (
                  <label className="flex cursor-pointer items-center justify-between border border-[#C5A47E]/50 bg-[#C5A47E]/[0.07] px-4 py-3.5">
                    <span className="flex items-center gap-3 text-[13px] text-white">
                      <input
                        type="checkbox"
                        checked={applyTradeInValue}
                        onChange={(e) => setApplyTradeInValue(e.target.checked)}
                        className="h-4 w-4 accent-[#C5A47E]"
                      />
                      Apply Saved {tradeIn.year} {tradeIn.brand} {tradeIn.model}
                    </span>
                    <span className="font-mono text-[13px] tabular-nums text-[#C5A47E]">
                      − {formatINR(tradeIn.recommendedValue)}
                    </span>
                  </label>
                )}
              </div>
            </div>

            {/* Ledger + Monochrome Actions */}
            <div className="flex flex-col justify-between border border-white/10 bg-[#12151C] p-6 sm:p-7 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h4 className="font-display text-[17px] font-semibold text-[#F9F8F6]">Bidar Price Breakdown</h4>
                  <span className="font-mono text-[11px] tracking-[0.1em] text-[#C5A47E]">KA-38</span>
                </div>

                <dl className="mt-5 space-y-3 text-[13px]">
                  <div className="flex justify-between"><dt className="text-white/55">Ex-Showroom ({variant.code})</dt><dd className="font-mono tabular-nums text-white">{formatINR(pricing.exShowroom)}</dd></div>
                  <div className="flex justify-between"><dt className="text-white/55">Karnataka RTO (~{pricing.rtoRatePercent}%)</dt><dd className="font-mono tabular-nums text-white">{formatINR(pricing.rtoCharges)}</dd></div>
                  <div className="flex justify-between"><dt className="text-white/55">Insurance Estimate</dt><dd className="font-mono tabular-nums text-white">{formatINR(pricing.insurance)}</dd></div>
                  <div className="flex justify-between"><dt className="text-white/55">FASTag &amp; Handling</dt><dd className="font-mono tabular-nums text-white">{formatINR(pricing.fastagAndMisc)}</dd></div>
                  {accessoriesTotal > 0 && (
                    <div className="flex justify-between"><dt className="text-white/55">Accessories ({selectedAccessories.length})</dt><dd className="font-mono tabular-nums text-white">{formatINR(accessoriesTotal)}</dd></div>
                  )}
                  {pricing.exchangeSavings > 0 && (
                    <div className="flex justify-between text-[#C5A47E]"><dt>Exchange Bonus</dt><dd className="font-mono tabular-nums">− {formatINR(pricing.exchangeSavings)}</dd></div>
                  )}
                  {pricing.corporateSavings > 0 && (
                    <div className="flex justify-between text-[#C5A47E]"><dt>Corporate / CSD</dt><dd className="font-mono tabular-nums">− {formatINR(pricing.corporateSavings)}</dd></div>
                  )}
                  <div className="flex justify-between border-t border-white/15 pt-4 text-[16px] font-semibold text-white">
                    <dt>On-Road Estimate</dt>
                    <dd className="font-mono tabular-nums">{formatINR(pricing.netOnRoad)}</dd>
                  </div>
                  {applyTradeInValue && tradeIn && (
                    <div className="flex justify-between border border-[#C5A47E]/30 bg-[#C5A47E]/10 px-3 py-2 text-[13px] font-semibold text-[#C5A47E]">
                      <dt>Net After Trade-In</dt>
                      <dd className="font-mono tabular-nums">{formatINR(pricing.netPayableAfterTradeIn)}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-7 space-y-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 bg-[#F9F8F6] px-5 py-3.5 text-[13px] font-semibold tracking-[0.02em] text-[#0B0D11] transition-colors hover:bg-[#C5A47E]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Get This Build on WhatsApp
                </a>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveToGarage}
                    className={`flex items-center justify-center gap-2 border px-3 py-2.5 text-[12px] font-medium transition-colors ${
                      isBuildSaved
                        ? 'border-[#C5A47E] bg-[#C5A47E]/15 text-[#C5A47E]'
                        : 'border-white/25 text-white hover:border-[#C5A47E] hover:text-[#C5A47E]'
                    }`}
                  >
                    {isBuildSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                    {isBuildSaved ? 'Saved in Garage' : 'Save to Garage'}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenGarage}
                    className="flex items-center justify-center gap-2 border border-white/15 px-3 py-2.5 text-[12px] font-medium text-white/80 transition-colors hover:border-white/40 hover:text-white"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    My Garage ({garageBuilds.length}/{MAX_SAVED_BUILDS})
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handlePrintQuote}
                    className="flex items-center justify-center gap-2 border border-white/20 px-3 py-2.5 text-[12px] font-medium text-white/90 transition-colors hover:border-[#C5A47E] hover:text-[#C5A47E]"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Quote Card PDF
                  </button>
                  <button
                    type="button"
                    onClick={copyQuoteText}
                    className="flex items-center justify-center gap-2 border border-white/15 px-3 py-2.5 text-[12px] font-medium text-white/75 transition-colors hover:border-white/40 hover:text-white"
                  >
                    {copiedQuote ? <Check className="h-3.5 w-3.5 text-[#C5A47E]" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedQuote ? 'Copied' : 'Copy Quote'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookTestDrive(car.name);
                  }}
                  className="w-full py-2.5 text-[12px] font-medium tracking-[0.03em] text-[#C5A47E] transition-opacity hover:opacity-80"
                >
                  Book Doorstep Test Drive for {car.name} →
                </button>

                {quoteSavedToast && (
                  <p className="text-center font-mono text-[11px] text-[#C5A47E]">
                    Quote saved &amp; prepared for PDF print.
                  </p>
                )}
                {garageFeedback && (
                  <p className="text-center font-mono text-[11px] text-[#C5A47E]">
                    {garageFeedback}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

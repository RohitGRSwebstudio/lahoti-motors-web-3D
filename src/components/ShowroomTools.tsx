import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  RefreshCcw,
  GitCompare,
  Fuel,
  Calculator,
  Wrench,
  Car,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import { ARENA_MODELS, calculateKarnatakaOnRoad, CarModel, DEALERSHIP_INFO } from '../data/arenaCatalog';
import { calculateMonthlyEMI, formatINR, isValidIndianPhone } from '../utils/format';
import {
  clearTradeInEstimate,
  getServiceBookings,
  saveServiceBooking,
  saveTradeInEstimate,
  ServiceBooking,
  TradeInEstimate,
} from '../utils/storage';
import { HIGHWAY_ROUTES } from '../utils/yardStock';
import { useScrollReveal } from '../hooks/useScrollReveal';

type ConsoleTab = 'quiz' | 'exchange' | 'compare' | 'fuel' | 'emi' | 'service';

interface Props {
  tradeIn: TradeInEstimate | null;
  onTradeInChange: (estimate: TradeInEstimate | null) => void;
  onOpenCarStudio: (car: CarModel) => void;
}

const CONSOLE_TABS: { id: ConsoleTab; label: string; icon: typeof Compass }[] = [
  { id: 'quiz', label: 'AI Car Quiz', icon: Compass },
  { id: 'exchange', label: 'Old Car Exchange', icon: RefreshCcw },
  { id: 'compare', label: 'Car Comparison', icon: GitCompare },
  { id: 'fuel', label: 'Fuel Savings', icon: Fuel },
  { id: 'emi', label: 'EMI Calculator', icon: Calculator },
  { id: 'service', label: 'Bidar Service', icon: Wrench },
];

const EXCHANGE_BRANDS = ['Maruti Suzuki', 'Hyundai', 'Tata', 'Honda', 'Mahindra', 'Toyota', 'Kia', 'Other'];

export function ShowroomTools({ tradeIn, onTradeInChange, onOpenCarStudio }: Props) {
  const { ref, visible } = useScrollReveal<HTMLElement>(0.08);
  const [activeTab, setActiveTab] = useState<ConsoleTab>('quiz');

  // 1. Quiz state
  const [quizStep, setQuizStep] = useState(1);
  const [budget, setBudget] = useState<'under-6' | '6-9' | 'above-9'>('6-9');
  const [seating, setSeating] = useState<'5' | '7'>('5');
  const [driving, setDriving] = useState<'city' | 'highway' | 'mixed'>('mixed');
  const [quizComplete, setQuizComplete] = useState(false);

  const recommendedCar = useMemo(() => {
    if (seating === '7') {
      return budget === 'under-6' ? ARENA_MODELS.find((m) => m.id === 'eeco')! : ARENA_MODELS.find((m) => m.id === 'ertiga')!;
    }
    if (budget === 'under-6') {
      return driving === 'city' ? ARENA_MODELS.find((m) => m.id === 'altok10')! : ARENA_MODELS.find((m) => m.id === 'celerio')!;
    }
    if (budget === '6-9') {
      if (driving === 'city') return ARENA_MODELS.find((m) => m.id === 'swift')!;
      if (driving === 'highway') return ARENA_MODELS.find((m) => m.id === 'dzire')!;
      return ARENA_MODELS.find((m) => m.id === 'wagonr')!;
    }
    return driving === 'city' ? ARENA_MODELS.find((m) => m.id === 'dzire')! : ARENA_MODELS.find((m) => m.id === 'brezza')!;
  }, [budget, seating, driving]);

  const recommendedReason = useMemo(() => {
    if (recommendedCar.id === 'ertiga') return 'Three-row family comfort, Smart Hybrid efficiency, and roof-mounted rear AC engineered for highway touring.';
    if (recommendedCar.id === 'eeco') return 'Practical 7-seater utility with durable mechanics and low ownership cost under ₹6 Lakh ex-showroom.';
    if (recommendedCar.id === 'brezza') return 'Commanding 198 mm ground clearance, 6 airbags, and refined highway poise for North Karnataka roads.';
    if (recommendedCar.id === 'dzire') return '5-Star Global NCAP reassurance, spacious 382 L boot, and poised compact-sedan comfort.';
    if (recommendedCar.id === 'swift') return 'Agile Z-Series 1.2L powertrain tailored for responsive city commutes and iconic styling.';
    if (recommendedCar.id === 'wagonr') return 'Effortless tall-boy ingress, airy headroom, and dependable everyday mileage.';
    if (recommendedCar.id === 'celerio') return 'Benchmark petrol and S-CNG efficiency with a generous 313 L boot.';
    return 'Compact footprint, effortless city parking, and the lineup’s lowest monthly ownership cost.';
  }, [recommendedCar.id]);

  // 2. Trade-In state
  const [exBrand, setExBrand] = useState('Maruti Suzuki');
  const [exModel, setExModel] = useState('Swift / Wagon R');
  const [exYear, setExYear] = useState(2019);
  const [exKm, setExKm] = useState(48000);
  const [exCondition, setExCondition] = useState<'Excellent' | 'Good' | 'Fair'>('Good');

  const handleEstimateTradeIn = (e: FormEvent) => {
    e.preventDefault();
    const age = Math.max(1, 2026 - exYear);
    const baseByBrand = exBrand === 'Toyota' ? 560000 : exBrand === 'Maruti Suzuki' || exBrand === 'Hyundai' ? 510000 : 470000;
    const depreciation = Math.pow(0.87, age);
    const kmFactor = Math.max(0.68, 1 - exKm / 260000);
    const condFactor = exCondition === 'Excellent' ? 1.12 : exCondition === 'Good' ? 1 : 0.85;
    const mid = Math.max(75000, Math.round((baseByBrand * depreciation * kmFactor * condFactor) / 5000) * 5000);
    const est: TradeInEstimate = {
      brand: exBrand,
      model: exModel.trim() || 'Hatchback / Sedan',
      year: exYear,
      kmDriven: exKm,
      condition: exCondition,
      lowEstimate: Math.max(60000, mid - 20000),
      highEstimate: mid + 20000,
      recommendedValue: mid,
      exchangeBonus: 15000,
      updatedAt: new Date().toLocaleDateString('en-IN'),
    };
    saveTradeInEstimate(est);
    onTradeInChange(est);
  };

  // 3. Compare state
  const [compareAId, setCompareAId] = useState('brezza');
  const [compareBId, setCompareBId] = useState('dzire');
  const carA = ARENA_MODELS.find((m) => m.id === compareAId) ?? ARENA_MODELS[0];
  const carB = ARENA_MODELS.find((m) => m.id === compareBId) ?? ARENA_MODELS[2];
  const onRoadA = calculateKarnatakaOnRoad({ exShowroom: carA.variants[0].exShowroom, accessoriesTotal: 0, includeExchangeBonus: false, exchangeBonusAmount: 0, includeCorporate: false, corporateDiscountAmount: 0 }).netOnRoad;
  const onRoadB = calculateKarnatakaOnRoad({ exShowroom: carB.variants[0].exShowroom, accessoriesTotal: 0, includeExchangeBonus: false, exchangeBonusAmount: 0, includeCorporate: false, corporateDiscountAmount: 0 }).netOnRoad;

  // 4. Fuel state
  const [dailyKm, setDailyKm] = useState(45);
  const [petrolPrice, setPetrolPrice] = useState(103);
  const [cngPrice, setCngPrice] = useState(86);
  const [selectedRouteId, setSelectedRouteId] = useState<string>(HIGHWAY_ROUTES[0].id);

  const selectedRoute = useMemo(
    () => HIGHWAY_ROUTES.find((r) => r.id === selectedRouteId) ?? HIGHWAY_ROUTES[0],
    [selectedRouteId]
  );

  const routeCalc = useMemo(() => {
    const roundTripKm = selectedRoute.oneWayKm * 2;
    const petrolCost = Math.round((roundTripKm / 18.5) * petrolPrice);
    const hybridCost = Math.round((roundTripKm / 20.5) * petrolPrice);
    const cngCost = Math.round((roundTripKm / 28.5) * cngPrice);
    return {
      roundTripKm,
      petrolCost,
      hybridCost,
      cngCost,
      cngSavings: Math.max(0, petrolCost - cngCost),
    };
  }, [selectedRoute, petrolPrice, cngPrice]);

  const fuelCalc = useMemo(() => {
    const totalKm5Yr = dailyKm * 365 * 5;
    const petrolCost = Math.round((totalKm5Yr / 18.5) * petrolPrice);
    const hybridCost = Math.round((totalKm5Yr / 20.5) * petrolPrice);
    const cngCost = Math.round((totalKm5Yr / 28.5) * cngPrice);
    return {
      totalKm5Yr,
      petrolCost,
      hybridCost,
      cngCost,
      cngSavings: Math.max(0, petrolCost - cngCost),
      hybridSavings: Math.max(0, petrolCost - hybridCost),
      maxCost: Math.max(petrolCost, hybridCost, cngCost, 1),
    };
  }, [dailyKm, petrolPrice, cngPrice]);

  // 5. EMI state
  const [emiCarId, setEmiCarId] = useState('brezza');
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [tenureYears, setTenureYears] = useState(5);
  const [interestRate, setInterestRate] = useState(8.9);
  const emiCar = ARENA_MODELS.find((m) => m.id === emiCarId) ?? ARENA_MODELS[0];
  const emiSummary = useMemo(() => {
    const vehiclePrice = calculateKarnatakaOnRoad({
      exShowroom: emiCar.variants[1]?.exShowroom ?? emiCar.variants[0].exShowroom,
      accessoriesTotal: 0,
      includeExchangeBonus: false,
      exchangeBonusAmount: 0,
      includeCorporate: false,
      corporateDiscountAmount: 0,
    }).netOnRoad;
    const downPayment = Math.round((vehiclePrice * downPaymentPercent) / 100);
    const principal = Math.max(0, vehiclePrice - downPayment);
    const monthly = calculateMonthlyEMI(principal, interestRate, tenureYears);
    const totalPayable = monthly * tenureYears * 12;
    const totalInterest = Math.max(0, totalPayable - principal);
    const interestShare = totalPayable > 0 ? Math.round((totalInterest / totalPayable) * 100) : 0;
    return { vehiclePrice, downPayment, principal, monthly, totalPayable, totalInterest, interestShare };
  }, [emiCar, downPaymentPercent, tenureYears, interestRate]);

  const donutRadius = 56;
  const donutCirc = 2 * Math.PI * donutRadius;
  const interestDash = (emiSummary.interestShare / 100) * donutCirc;

  // 6. Service state
  const [serviceTab, setServiceTab] = useState<ServiceBooking['serviceType']>('Express Service');
  const [svcCar, setSvcCar] = useState('Brezza');
  const [svcReg, setSvcReg] = useState('KA-38-');
  const [svcDate, setSvcDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [svcLocality, setSvcLocality] = useState(DEALERSHIP_INFO.localities[0]);
  const [svcName, setSvcName] = useState('');
  const [svcPhone, setSvcPhone] = useState('');
  const [svcError, setSvcError] = useState('');
  const [svcConfirmed, setSvcConfirmed] = useState<ServiceBooking | null>(null);
  const [svcHistory, setSvcHistory] = useState<ServiceBooking[]>(() => getServiceBookings());

  const handleServiceSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (svcName.trim().length < 2) {
      setSvcError('Please enter your full name.');
      return;
    }
    if (!isValidIndianPhone(svcPhone)) {
      setSvcError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setSvcError('');
    const record: ServiceBooking = {
      id: `SV-${Date.now().toString().slice(-5)}`,
      serviceType: serviceTab,
      carModel: svcCar,
      regNumber: svcReg.trim() || 'New / Learning',
      preferredDate: svcDate,
      locality: svcLocality,
      customerName: svcName.trim(),
      phone: svcPhone.trim(),
      createdAt: new Date().toLocaleDateString('en-IN'),
    };
    const next = saveServiceBooking(record);
    setSvcHistory(next);
    setSvcConfirmed(record);
  };

  return (
    <section
      ref={ref}
      id="console"
      className={`reveal mx-auto max-w-[1440px] px-6 py-20 lg:px-10 lg:py-28 ${visible ? 'is-visible' : ''}`}
    >
      {/* Editorial Header */}
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#C5A47E]">
            DIGITAL CONCIERGE <span className="mx-2 text-[#0B0D11]/20">·</span> BIDAR
          </p>
          <h2 className="font-display mt-3 text-[clamp(2rem,3.4vw,2.95rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0B0D11]">
            Ownership Suite
          </h2>
        </div>
        <p className="max-w-md text-[14px] leading-relaxed text-[#0B0D11]/60">
          Every buying calculation, exchange valuation, comparison, and workshop appointment in one seamless console.
        </p>
      </div>

      {/* Single Floating Tabbed Architectural Console */}
      <div className="border border-[#0B0D11]/[0.08] bg-white shadow-museum">
        {/* Console Tab Bar */}
        <div
          className="flex overflow-x-auto border-b border-[#0B0D11]/[0.08] bg-[#FAF9F6]"
          role="tablist"
          aria-label="Ownership tools console"
        >
          {CONSOLE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex shrink-0 items-center gap-2.5 whitespace-nowrap px-6 py-4 text-[13px] font-medium transition-colors duration-200 ${
                  active ? 'bg-white text-[#0B0D11]' : 'text-[#0B0D11]/50 hover:text-[#0B0D11]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#C5A47E]' : ''}`} />
                {tab.label}
                {active && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0B0D11]" />}
              </button>
            );
          })}
        </div>

        {/* Dynamic Console Content Panel */}
        <div key={activeTab} className="animate-panel-fade p-7 sm:p-10 lg:p-12">
          {/* TAB 1: AI CAR QUIZ */}
          {activeTab === 'quiz' && (
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="font-mono text-[11px] tracking-[0.12em] text-[#C5A47E]">01 / GUIDED MATCH</p>
                <h3 className="font-display mt-2 text-[28px] font-bold tracking-[-0.025em] text-[#0B0D11]">
                  Find Your Ideal ARENA Model
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#0B0D11]/60">
                  Answer three quick preferences and launch straight into a dark-studio 3D walkthrough of your best match.
                </p>
                {quizComplete && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuizComplete(false);
                      setQuizStep(1);
                    }}
                    className="mt-6 text-[13px] font-semibold text-[#0B0D11] underline decoration-[#C5A47E] underline-offset-4"
                  >
                    Start Over
                  </button>
                )}
              </div>

              <div className="lg:col-span-7">
                {!quizComplete ? (
                  <div>
                    <div className="mb-7 flex items-center gap-2">
                      {[1, 2, 3].map((s) => (
                        <div key={s} className={`h-[2px] flex-1 transition-colors ${s <= quizStep ? 'bg-[#0B0D11]' : 'bg-[#0B0D11]/10'}`} />
                      ))}
                    </div>

                    {quizStep === 1 && (
                      <div>
                        <p className="text-[14px] font-semibold text-[#0B0D11]">Select your comfortable budget range</p>
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {[
                            { id: 'under-6', label: 'Under ₹6 Lakh', sub: 'City efficiency' },
                            { id: '6-9', label: '₹6 – ₹9 Lakh', sub: 'Flagship value' },
                            { id: 'above-9', label: '₹9 Lakh+', sub: 'SUV & 7-Seater' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => { setBudget(opt.id as 'under-6' | '6-9' | 'above-9'); setQuizStep(2); }}
                              className="border border-[#0B0D11]/10 bg-[#FAF9F6] p-5 text-left transition-colors hover:border-[#0B0D11] hover:bg-white"
                            >
                              <p className="text-[15px] font-semibold text-[#0B0D11]">{opt.label}</p>
                              <p className="mt-1 text-[12px] text-[#0B0D11]/55">{opt.sub}</p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {quizStep === 2 && (
                      <div>
                        <p className="text-[14px] font-semibold text-[#0B0D11]">Preferred family seating capacity</p>
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {[
                            { id: '5', label: '5-Seater', sub: 'Agile daily comfort & boot space' },
                            { id: '7', label: '7-Seater', sub: 'Extended family & weekend tours' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => { setSeating(opt.id as '5' | '7'); setQuizStep(3); }}
                              className="border border-[#0B0D11]/10 bg-[#FAF9F6] p-5 text-left transition-colors hover:border-[#0B0D11] hover:bg-white"
                            >
                              <p className="text-[15px] font-semibold text-[#0B0D11]">{opt.label}</p>
                              <p className="mt-1 text-[12px] text-[#0B0D11]/55">{opt.sub}</p>
                            </button>
                          ))}
                        </div>
                        <button type="button" onClick={() => setQuizStep(1)} className="mt-5 text-[12px] font-medium text-[#0B0D11]/60 hover:text-[#0B0D11]">← Previous Step</button>
                      </div>
                    )}

                    {quizStep === 3 && (
                      <div>
                        <p className="text-[14px] font-semibold text-[#0B0D11]">Primary driving environment</p>
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {[
                            { id: 'city', label: 'City Traffic', sub: 'Bidar daily' },
                            { id: 'mixed', label: 'Balanced Mix', sub: 'Town & highway' },
                            { id: 'highway', label: 'Long Highways', sub: 'Gulbarga / Hyd' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => { setDriving(opt.id as 'city' | 'highway' | 'mixed'); setQuizComplete(true); }}
                              className="border border-[#0B0D11]/10 bg-[#FAF9F6] p-5 text-left transition-colors hover:border-[#0B0D11] hover:bg-white"
                            >
                              <p className="text-[15px] font-semibold text-[#0B0D11]">{opt.label}</p>
                              <p className="mt-1 text-[12px] text-[#0B0D11]/55">{opt.sub}</p>
                            </button>
                          ))}
                        </div>
                        <button type="button" onClick={() => setQuizStep(2)} className="mt-5 text-[12px] font-medium text-[#0B0D11]/60 hover:text-[#0B0D11]">← Previous Step</button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="border border-[#0B0D11]/12 bg-[#0B0D11] p-7 text-[#F9F8F6] sm:p-8">
                    <p className="font-mono text-[11px] tracking-[0.14em] text-[#C5A47E]">RECOMMENDED MATCH</p>
                    <h4 className="font-display mt-2 text-[32px] font-bold tracking-[-0.03em] text-[#F9F8F6]">
                      {recommendedCar.name}
                    </h4>
                    <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-white/70">{recommendedReason}</p>
                    <p className="mt-4 font-mono text-[13px] tabular-nums text-[#C5A47E]">
                      Starts {formatINR(recommendedCar.variants[0].exShowroom)} Ex-Showroom · {recommendedCar.seats}-Seater
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenCarStudio(recommendedCar)}
                      className="mt-6 inline-flex items-center gap-2 bg-[#F9F8F6] px-6 py-3 text-[13px] font-semibold text-[#0B0D11] transition-colors hover:bg-[#C5A47E]"
                    >
                      Configure {recommendedCar.shortName} in 3D
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: OLD CAR EXCHANGE */}
          {activeTab === 'exchange' && (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="font-mono text-[11px] tracking-[0.12em] text-[#C5A47E]">02 / TRUE VALUE</p>
                <h3 className="font-display mt-2 text-[28px] font-bold tracking-[-0.025em] text-[#0B0D11]">
                  Old Car Exchange Estimator
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#0B0D11]/60">
                  Receive an instant indicative valuation plus <strong className="text-[#0B0D11]">₹15,000 Exchange Bonus</strong> auto-synced directly into the 3D configurator.
                </p>

                {tradeIn && (
                  <div className="mt-7 border border-[#0B0D11]/12 bg-[#0B0D11] p-6 text-[#F9F8F6]">
                    <p className="font-mono text-[10px] tracking-[0.12em] text-[#C5A47E]">
                      SAVED ESTIMATE · {tradeIn.year} {tradeIn.brand} {tradeIn.model}
                    </p>
                    <p className="font-mono mt-2 text-[24px] font-semibold tabular-nums">
                      {formatINR(tradeIn.lowEstimate)} – {formatINR(tradeIn.highEstimate)}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-[12px]">
                      <span className="text-[#C5A47E]">+ ₹15,000 Bonus Eligible</span>
                      <button
                        type="button"
                        onClick={() => { clearTradeInEstimate(); onTradeInChange(null); }}
                        className="text-white/60 hover:text-white"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <form onSubmit={handleEstimateTradeIn} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-[#0B0D11]">Existing Brand</label>
                  <select value={exBrand} onChange={(e) => setExBrand(e.target.value)} className="w-full border border-[#0B0D11]/15 bg-[#FAF9F6] px-4 py-3 text-[14px] text-[#0B0D11] outline-none focus:border-[#0B0D11]">
                    {EXCHANGE_BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-[#0B0D11]">Model Name</label>
                  <input type="text" value={exModel} onChange={(e) => setExModel(e.target.value)} className="w-full border border-[#0B0D11]/15 bg-white px-4 py-3 text-[14px] text-[#0B0D11] outline-none focus:border-[#0B0D11]" />
                </div>
                <div>
                  <label className="mb-2 block text-[12px] font-semibold text-[#0B0D11]">Manufacturing Year <span className="font-mono text-[#C5A47E]">({exYear})</span></label>
                  <input type="range" min={2012} max={2025} value={exYear} onChange={(e) => setExYear(Number(e.target.value))} className="studio-slider mt-2 w-full" />
                </div>
                <div>
                  <label className="mb-2 block text-[12px] font-semibold text-[#0B0D11]">Kilometres Driven <span className="font-mono text-[#C5A47E]">({exKm.toLocaleString('en-IN')})</span></label>
                  <input type="range" min={5000} max={140000} step={5000} value={exKm} onChange={(e) => setExKm(Number(e.target.value))} className="studio-slider mt-2 w-full" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 sm:col-span-2">
                  <div className="flex items-center border border-[#0B0D11]/12 p-1">
                    {(['Excellent', 'Good', 'Fair'] as const).map((cond) => (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => setExCondition(cond)}
                        className={`px-4 py-1.5 text-[12px] font-semibold transition-colors ${exCondition === cond ? 'bg-[#0B0D11] text-[#F9F8F6]' : 'text-[#0B0D11]/55 hover:text-[#0B0D11]'}`}
                      >
                        {cond}
                      </button>
                    ))}
                  </div>
                  <button type="submit" className="bg-[#0B0D11] px-7 py-3 text-[13px] font-semibold text-[#F9F8F6] transition-colors hover:bg-[#C5A47E] hover:text-[#0B0D11]">
                    Calculate Valuation
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: CAR COMPARISON */}
          {activeTab === 'compare' && (
            <div>
              <div className="flex flex-col justify-between gap-5 border-b border-[#0B0D11]/[0.08] pb-6 md:flex-row md:items-center">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.12em] text-[#C5A47E]">03 / SPECIFICATION MATRIX</p>
                  <h3 className="font-display mt-1.5 text-[26px] font-bold tracking-[-0.025em] text-[#0B0D11]">
                    Side-by-Side Comparison
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <select value={compareAId} onChange={(e) => setCompareAId(e.target.value)} aria-label="First model" className="border border-[#0B0D11]/15 bg-[#FAF9F6] px-4 py-2.5 text-[13px] font-semibold text-[#0B0D11]">
                    {ARENA_MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <span className="font-mono text-[12px] text-[#0B0D11]/40">VS</span>
                  <select value={compareBId} onChange={(e) => setCompareBId(e.target.value)} aria-label="Second model" className="border border-[#0B0D11]/15 bg-[#FAF9F6] px-4 py-2.5 text-[13px] font-semibold text-[#0B0D11]">
                    {ARENA_MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-[#0B0D11]/10">
                      <th className="py-4 text-[12px] font-medium text-[#0B0D11]/45">Parameter</th>
                      <th className="py-4 font-display text-[19px] font-semibold text-[#0B0D11]">{carA.name}</th>
                      <th className="py-4 font-display text-[19px] font-semibold text-[#0B0D11]">{carB.name}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0B0D11]/[0.06]">
                    <tr><td className="py-4 text-[#0B0D11]/60">Starting Ex-Showroom</td><td className="py-4 font-mono font-medium tabular-nums">{formatINR(carA.variants[0].exShowroom)}</td><td className="py-4 font-mono font-medium tabular-nums">{formatINR(carB.variants[0].exShowroom)}</td></tr>
                    <tr><td className="py-4 text-[#0B0D11]/60">Bidar On-Road (Base Est.)</td><td className="py-4 font-mono font-semibold tabular-nums text-[#0B0D11]">{formatINR(onRoadA)}</td><td className="py-4 font-mono font-semibold tabular-nums text-[#0B0D11]">{formatINR(onRoadB)}</td></tr>
                    <tr><td className="py-4 text-[#0B0D11]/60">Petrol / Hybrid Mileage</td><td className="py-4 font-mono tabular-nums">{carA.petrolMileageNum} km/l</td><td className="py-4 font-mono tabular-nums">{carB.petrolMileageNum} km/l</td></tr>
                    <tr><td className="py-4 text-[#0B0D11]/60">S-CNG Mileage</td><td className="py-4 font-mono tabular-nums">{carA.cngMileageNum ? `${carA.cngMileageNum} km/kg` : '—'}</td><td className="py-4 font-mono tabular-nums">{carB.cngMileageNum ? `${carB.cngMileageNum} km/kg` : '—'}</td></tr>
                    <tr><td className="py-4 text-[#0B0D11]/60">Engine &amp; Output</td><td className="py-4">{carA.displacement} · {carA.maxPower.split('@')[0]}</td><td className="py-4">{carB.displacement} · {carB.maxPower.split('@')[0]}</td></tr>
                    <tr><td className="py-4 text-[#0B0D11]/60">Safety &amp; Airbags</td><td className="py-4">{carA.airbags} Airbags · {carA.safetyRating}</td><td className="py-4">{carB.airbags} Airbags · {carB.safetyRating}</td></tr>
                    <tr><td className="py-4 text-[#0B0D11]/60">Seating &amp; Boot Space</td><td className="py-4">{carA.seats}-Seater · {carA.bootSpace}</td><td className="py-4">{carB.seats}-Seater · {carB.bootSpace}</td></tr>
                    <tr><td className="py-4 text-[#0B0D11]/60">Ground Clearance</td><td className="py-4 font-mono tabular-nums">{carA.groundClearance}</td><td className="py-4 font-mono tabular-nums">{carB.groundClearance}</td></tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <button type="button" onClick={() => onOpenCarStudio(carA)} className="bg-[#0B0D11] px-6 py-3 text-[13px] font-semibold text-[#F9F8F6] hover:bg-[#C5A47E] hover:text-[#0B0D11]">
                  Configure {carA.shortName} in 3D
                </button>
                <button type="button" onClick={() => onOpenCarStudio(carB)} className="border border-[#0B0D11] px-6 py-3 text-[13px] font-semibold text-[#0B0D11] hover:bg-[#0B0D11] hover:text-[#F9F8F6]">
                  Configure {carB.shortName} in 3D
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: FUEL SAVINGS */}
          {activeTab === 'fuel' && (
            <div className="space-y-9">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-5">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.12em] text-[#C5A47E]">04 / 5-YEAR OWNERSHIP</p>
                    <h3 className="font-display mt-1.5 text-[28px] font-bold tracking-[-0.025em] text-[#0B0D11]">
                      Fuel Savings Calculator
                    </h3>
                  </div>
                  <div>
                    <div className="flex justify-between text-[13px] font-semibold">
                      <span>Daily Driving</span>
                      <span className="font-mono tabular-nums text-[#C5A47E]">{dailyKm} km / day</span>
                    </div>
                    <input type="range" min={10} max={140} step={5} value={dailyKm} onChange={(e) => setDailyKm(Number(e.target.value))} className="studio-slider mt-3 w-full" />
                    <p className="mt-2 font-mono text-[12px] tabular-nums text-[#0B0D11]/55">5-Yr Distance: {fuelCalc.totalKm5Yr.toLocaleString('en-IN')} km</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-[12px] font-semibold">Bidar Petrol (₹/L)</label>
                      <input type="number" min={80} max={140} value={petrolPrice} onChange={(e) => setPetrolPrice(Math.max(80, Number(e.target.value)))} className="w-full border border-[#0B0D11]/15 bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-[14px] tabular-nums" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-semibold">Bidar S-CNG (₹/kg)</label>
                      <input type="number" min={60} max={120} value={cngPrice} onChange={(e) => setCngPrice(Math.max(60, Number(e.target.value)))} className="w-full border border-[#0B0D11]/15 bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-[14px] tabular-nums" />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-8 lg:col-span-7">
                  <div className="space-y-5">
                    {[
                      { label: 'Standard Petrol', value: fuelCalc.petrolCost, color: '#0B0D11' },
                      { label: 'Smart Hybrid (SHVS)', value: fuelCalc.hybridCost, color: '#C5A47E' },
                      { label: 'S-CNG Bi-Fuel', value: fuelCalc.cngCost, color: '#646A75' },
                    ].map((bar) => (
                      <div key={bar.label}>
                        <div className="mb-2 flex justify-between text-[13px]">
                          <span className="font-medium text-[#0B0D11]">{bar.label}</span>
                          <span className="font-mono font-semibold tabular-nums">{formatINR(bar.value)}</span>
                        </div>
                        <div className="h-2.5 w-full bg-[#0B0D11]/[0.06]">
                          <div className="h-full transition-all duration-300" style={{ width: `${Math.round((bar.value / fuelCalc.maxCost) * 100)}%`, backgroundColor: bar.color }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="bg-[#0B0D11] p-6 text-[#F9F8F6]">
                      <p className="font-mono text-[10px] tracking-[0.12em] text-[#C5A47E]">5-YR S-CNG SAVINGS</p>
                      <p className="font-mono mt-2 text-[28px] font-semibold tabular-nums">{formatINR(fuelCalc.cngSavings)}</p>
                    </div>
                    <div className="border border-[#0B0D11]/10 bg-[#FAF9F6] p-6">
                      <p className="font-mono text-[10px] tracking-[0.12em] text-[#0B0D11]/55">5-YR HYBRID SAVINGS</p>
                      <p className="font-mono mt-2 text-[28px] font-semibold tabular-nums text-[#0B0D11]">{formatINR(fuelCalc.hybridSavings)}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Popular Highway Route Round-Trip Estimator */}
              <div className="border-t border-[#0B0D11]/[0.08] pt-8">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                  <div>
                    <p className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-[#C5A47E]">
                      <MapPin className="h-3.5 w-3.5" />
                      POPULAR HIGHWAY ROUTE ESTIMATOR
                    </p>
                    <p className="mt-1 text-[13px] text-[#0B0D11]/60">
                      Instant round-trip fuel cost from Bidar at your entered Petrol &amp; S-CNG rates.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {HIGHWAY_ROUTES.map((route) => {
                      const active = route.id === selectedRoute.id;
                      return (
                        <button
                          key={route.id}
                          type="button"
                          onClick={() => setSelectedRouteId(route.id)}
                          className={`whitespace-nowrap border px-4 py-2 text-[12px] font-semibold transition-colors ${
                            active
                              ? 'border-[#0B0D11] bg-[#0B0D11] text-[#F9F8F6]'
                              : 'border-[#0B0D11]/15 bg-[#FAF9F6] text-[#0B0D11]/70 hover:border-[#0B0D11] hover:text-[#0B0D11]'
                          }`}
                        >
                          {route.label} <span className={`ml-1 font-mono text-[11px] ${active ? 'text-[#C5A47E]' : 'text-[#0B0D11]/45'}`}>{route.oneWayKm} km</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="border border-[#0B0D11]/10 bg-[#FAF9F6] p-4">
                    <p className="font-mono text-[10px] tracking-[0.1em] text-[#0B0D11]/50">ROUND TRIP · {selectedRoute.note.toUpperCase()}</p>
                    <p className="font-mono mt-1.5 text-[22px] font-semibold tabular-nums text-[#0B0D11]">{routeCalc.roundTripKm.toLocaleString('en-IN')} km</p>
                  </div>
                  <div className="border border-[#0B0D11]/10 bg-white p-4">
                    <p className="font-mono text-[10px] tracking-[0.1em] text-[#0B0D11]/50">PETROL (18.5 KM/L)</p>
                    <p className="font-mono mt-1.5 text-[22px] font-semibold tabular-nums text-[#0B0D11]">{formatINR(routeCalc.petrolCost)}</p>
                  </div>
                  <div className="border border-[#0B0D11]/10 bg-white p-4">
                    <p className="font-mono text-[10px] tracking-[0.1em] text-[#0B0D11]/50">SMART HYBRID (20.5 KM/L)</p>
                    <p className="font-mono mt-1.5 text-[22px] font-semibold tabular-nums text-[#0B0D11]">{formatINR(routeCalc.hybridCost)}</p>
                  </div>
                  <div className="bg-[#0B0D11] p-4 text-[#F9F8F6]">
                    <p className="font-mono text-[10px] tracking-[0.1em] text-[#C5A47E]">S-CNG (28.5 KM/KG)</p>
                    <div className="mt-1.5 flex items-baseline justify-between gap-2">
                      <p className="font-mono text-[22px] font-semibold tabular-nums">{formatINR(routeCalc.cngCost)}</p>
                      <span className="font-mono text-[11px] text-[#C5A47E]">Save {formatINR(routeCalc.cngSavings)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: EMI CALCULATOR */}
          {activeTab === 'emi' && (
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.12em] text-[#C5A47E]">05 / FINANCING</p>
                  <h3 className="font-display mt-1.5 text-[28px] font-bold tracking-[-0.025em] text-[#0B0D11]">
                    EMI Planner
                  </h3>
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold">Select Model (VXi Bidar On-Road)</label>
                  <select value={emiCarId} onChange={(e) => setEmiCarId(e.target.value)} className="w-full border border-[#0B0D11]/15 bg-[#FAF9F6] px-4 py-3 text-[14px] font-semibold">
                    {ARENA_MODELS.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div>
                  <div className="flex justify-between text-[13px] font-semibold">
                    <span>Down Payment</span>
                    <span className="font-mono tabular-nums">{downPaymentPercent}% · {formatINR(emiSummary.downPayment)}</span>
                  </div>
                  <input type="range" min={10} max={60} step={5} value={downPaymentPercent} onChange={(e) => setDownPaymentPercent(Number(e.target.value))} className="studio-slider mt-3 w-full" />
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <div className="flex justify-between text-[13px] font-semibold">
                      <span>Tenure</span>
                      <span className="font-mono tabular-nums">{tenureYears} Years</span>
                    </div>
                    <input type="range" min={1} max={7} step={1} value={tenureYears} onChange={(e) => setTenureYears(Number(e.target.value))} className="studio-slider mt-3 w-full" />
                  </div>
                  <div>
                    <div className="flex justify-between text-[13px] font-semibold">
                      <span>Interest Rate</span>
                      <span className="font-mono tabular-nums">{interestRate.toFixed(1)}%</span>
                    </div>
                    <input type="range" min={7.5} max={12.5} step={0.1} value={interestRate} onChange={(e) => setInterestRate(Number(e.target.value))} className="studio-slider mt-3 w-full" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center border border-[#0B0D11]/10 bg-[#FAF9F6] p-8 lg:col-span-5">
                <div className="relative h-40 w-40">
                  <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                    <circle cx="70" cy="70" r={donutRadius} fill="none" stroke="#0B0D11" strokeWidth="12" />
                    <circle cx="70" cy="70" r={donutRadius} fill="none" stroke="#C5A47E" strokeWidth="12" strokeDasharray={`${interestDash} ${donutCirc}`} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-[10px] tracking-[0.1em] text-[#0B0D11]/50">MONTHLY</span>
                    <span className="font-mono text-[17px] font-bold tabular-nums text-[#0B0D11]">{formatINR(emiSummary.monthly)}</span>
                  </div>
                </div>
                <div className="mt-6 w-full space-y-2 border-t border-[#0B0D11]/10 pt-4 text-[13px]">
                  <div className="flex justify-between"><span className="flex items-center gap-2 text-[#0B0D11]/65"><span className="h-2.5 w-2.5 bg-[#0B0D11]" /> Principal</span><span className="font-mono font-semibold tabular-nums">{formatINR(emiSummary.principal)}</span></div>
                  <div className="flex justify-between"><span className="flex items-center gap-2 text-[#0B0D11]/65"><span className="h-2.5 w-2.5 bg-[#C5A47E]" /> Interest</span><span className="font-mono font-semibold tabular-nums">{formatINR(emiSummary.totalInterest)}</span></div>
                  <div className="flex justify-between border-t border-[#0B0D11]/10 pt-2 font-semibold"><span>Total Payable</span><span className="font-mono tabular-nums">{formatINR(emiSummary.totalPayable)}</span></div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: BIDAR SERVICE, PICKUP & DRIVING SCHOOL */}
          {activeTab === 'service' && (
            <div>
              <div className="flex flex-col justify-between gap-5 border-b border-[#0B0D11]/[0.08] pb-6 md:flex-row md:items-center">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.12em] text-[#C5A47E]">06 / NAUBAD WORKSHOP</p>
                  <h3 className="font-display mt-1.5 text-[26px] font-bold tracking-[-0.025em] text-[#0B0D11]">
                    Service, Pickup &amp; Driving School
                  </h3>
                </div>
                <div className="flex flex-wrap border border-[#0B0D11]/12 p-1">
                  {[
                    { id: 'Express Service' as const, icon: Wrench },
                    { id: 'Free Bidar Home Pickup' as const, icon: Car },
                    { id: 'Maruti Driving School' as const, icon: GraduationCap },
                  ].map((t) => {
                    const Icon = t.icon;
                    const active = serviceTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => { setServiceTab(t.id); setSvcConfirmed(null); }}
                        className={`flex items-center gap-1.5 whitespace-nowrap px-4 py-2 text-[12px] font-semibold transition-colors ${active ? 'bg-[#0B0D11] text-[#F9F8F6]' : 'text-[#0B0D11]/55 hover:text-[#0B0D11]'}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {t.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {svcConfirmed ? (
                <div className="mt-7 flex flex-col justify-between gap-5 border border-[#0B0D11]/12 bg-[#0B0D11] p-7 text-[#F9F8F6] sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A47E]" />
                    <div>
                      <p className="font-display text-[18px] font-semibold">{svcConfirmed.serviceType} Scheduled ({svcConfirmed.id})</p>
                      <p className="mt-1 text-[13px] text-white/70">Confirmed for <strong>{svcConfirmed.preferredDate}</strong> · {svcConfirmed.locality}. Workshop team will reach <strong>{svcConfirmed.phone}</strong>.</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setSvcConfirmed(null)} className="shrink-0 bg-[#F9F8F6] px-5 py-2.5 text-[12px] font-semibold text-[#0B0D11]">
                    Book Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleServiceSubmit} className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
                  <div className="lg:col-span-2">
                    <label className="mb-1.5 block text-[12px] font-semibold">{serviceTab === 'Maruti Driving School' ? 'Course Vehicle' : 'Car Model'}</label>
                    <select value={svcCar} onChange={(e) => setSvcCar(e.target.value)} className="w-full border border-[#0B0D11]/15 bg-[#FAF9F6] px-3.5 py-2.5 text-[13px]">
                      {ARENA_MODELS.map((m) => <option key={m.id} value={m.name}>{m.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold">{serviceTab === 'Maruti Driving School' ? 'Level' : 'Reg. No'}</label>
                    <input type="text" value={svcReg} onChange={(e) => setSvcReg(e.target.value)} className="w-full border border-[#0B0D11]/15 bg-white px-3.5 py-2.5 font-mono text-[13px]" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold">Preferred Date</label>
                    <input type="date" value={svcDate} onChange={(e) => setSvcDate(e.target.value)} className="w-full border border-[#0B0D11]/15 bg-[#FAF9F6] px-3.5 py-2.5 text-[13px]" />
                  </div>
                  <div className="lg:col-span-2">
                    <label className="mb-1.5 block text-[12px] font-semibold">Bidar Locality</label>
                    <select value={svcLocality} onChange={(e) => setSvcLocality(e.target.value)} className="w-full border border-[#0B0D11]/15 bg-[#FAF9F6] px-3.5 py-2.5 text-[13px]">
                      {DEALERSHIP_INFO.localities.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
                    </select>
                  </div>
                  <div className="lg:col-span-2">
                    <label className="mb-1.5 block text-[12px] font-semibold">Full Name</label>
                    <input type="text" value={svcName} onChange={(e) => setSvcName(e.target.value)} placeholder="Your Name" className="w-full border border-[#0B0D11]/15 bg-white px-3.5 py-2.5 text-[13px]" />
                  </div>
                  <div className="lg:col-span-2">
                    <label className="mb-1.5 block text-[12px] font-semibold">Mobile Number</label>
                    <input type="tel" value={svcPhone} onChange={(e) => setSvcPhone(e.target.value)} placeholder="98XXXXXXXX" className="w-full border border-[#0B0D11]/15 bg-white px-3.5 py-2.5 font-mono text-[13px]" />
                  </div>
                  <div className="flex items-end lg:col-span-2">
                    <button type="submit" className="w-full bg-[#0B0D11] px-5 py-2.5 text-[13px] font-semibold text-[#F9F8F6] transition-colors hover:bg-[#C5A47E] hover:text-[#0B0D11]">
                      Confirm Slot
                    </button>
                  </div>
                  {svcError && <p className="text-[12px] font-medium text-[#B91C1C] sm:col-span-2 lg:col-span-6">{svcError}</p>}
                </form>
              )}

              {svcHistory.length > 0 && (
                <div className="mt-6 border-t border-[#0B0D11]/[0.08] pt-4 text-[12px] text-[#0B0D11]/55">
                  Saved requests: {svcHistory.slice(0, 3).map((b) => `${b.serviceType} (${b.carModel} · ${b.preferredDate})`).join('  /  ')}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

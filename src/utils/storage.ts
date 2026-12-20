export interface SavedQuote {
  id: string;
  buildCode: string;
  modelId: string;
  modelName: string;
  variantName: string;
  paintName: string;
  alloyName: string;
  accessories: string[];
  netOnRoad: number;
  createdAt: string;
}

export interface TestDriveBooking {
  id: string;
  modelName: string;
  locality: string;
  date: string;
  slot: string;
  customerName: string;
  phone: string;
  createdAt: string;
}

export interface ServiceBooking {
  id: string;
  serviceType: 'Express Service' | 'Free Bidar Home Pickup' | 'Maruti Driving School';
  carModel: string;
  regNumber: string;
  preferredDate: string;
  locality: string;
  customerName: string;
  phone: string;
  createdAt: string;
}

export interface TradeInEstimate {
  brand: string;
  model: string;
  year: number;
  kmDriven: number;
  condition: 'Excellent' | 'Good' | 'Fair';
  lowEstimate: number;
  highEstimate: number;
  recommendedValue: number;
  exchangeBonus: number;
  updatedAt: string;
}

export interface GarageBuild {
  id: string;
  buildCode: string;
  modelId: string;
  modelName: string;
  variantId: string;
  variantName: string;
  paintId: string;
  paintName: string;
  paintHex: string;
  alloyStyle: 'machined' | 'matte-black';
  alloyName: string;
  imageUrl?: string;
  accessories: string[];
  netOnRoad: number;
  yardStatus: string;
  createdAt: string;
}

export const MAX_SAVED_BUILDS = 3;

const KEYS = {
  quotes: 'lahoti_quotes',
  testDrives: 'lahoti_test_drives',
  services: 'lahoti_service_bookings',
  tradeIn: 'lahoti_trade_in',
  garage: 'lahoti_garage_builds',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota or privacy-mode restrictions
  }
}

export function getSavedQuotes(): SavedQuote[] {
  return safeRead<SavedQuote[]>(KEYS.quotes, []);
}

export function saveQuote(quote: SavedQuote): SavedQuote[] {
  const existing = getSavedQuotes().filter((q) => q.buildCode !== quote.buildCode);
  const next = [quote, ...existing].slice(0, 12);
  safeWrite(KEYS.quotes, next);
  return next;
}

export function getTestDriveBookings(): TestDriveBooking[] {
  return safeRead<TestDriveBooking[]>(KEYS.testDrives, []);
}

export function saveTestDriveBooking(booking: TestDriveBooking): TestDriveBooking[] {
  const next = [booking, ...getTestDriveBookings()].slice(0, 10);
  safeWrite(KEYS.testDrives, next);
  return next;
}

export function getServiceBookings(): ServiceBooking[] {
  return safeRead<ServiceBooking[]>(KEYS.services, []);
}

export function saveServiceBooking(booking: ServiceBooking): ServiceBooking[] {
  const next = [booking, ...getServiceBookings()].slice(0, 10);
  safeWrite(KEYS.services, next);
  return next;
}

export function getTradeInEstimate(): TradeInEstimate | null {
  return safeRead<TradeInEstimate | null>(KEYS.tradeIn, null);
}

export function saveTradeInEstimate(estimate: TradeInEstimate) {
  safeWrite(KEYS.tradeIn, estimate);
}

export function clearTradeInEstimate() {
  try {
    window.localStorage.removeItem(KEYS.tradeIn);
  } catch {
    // ignore
  }
}

export function getGarageBuilds(): GarageBuild[] {
  return safeRead<GarageBuild[]>(KEYS.garage, []).slice(0, MAX_SAVED_BUILDS);
}

export function saveGarageBuild(
  build: GarageBuild
): { builds: GarageBuild[]; saved: boolean; reason?: 'duplicate' | 'full' } {
  const existing = getGarageBuilds();
  if (existing.some((b) => b.buildCode === build.buildCode)) {
    return { builds: existing, saved: false, reason: 'duplicate' };
  }
  if (existing.length >= MAX_SAVED_BUILDS) {
    return { builds: existing, saved: false, reason: 'full' };
  }
  const next = [build, ...existing];
  safeWrite(KEYS.garage, next);
  return { builds: next, saved: true };
}

export function removeGarageBuild(buildCode: string): GarageBuild[] {
  const next = getGarageBuilds().filter((b) => b.buildCode !== buildCode);
  safeWrite(KEYS.garage, next);
  return next;
}


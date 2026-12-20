export type CarCategory = 'all' | 'suv' | 'hatchback' | 'sedan-mpv' | 'cng';

export type BodyArchetype = 'suv' | 'micro-suv' | 'hatchback' | 'tallboy' | 'sedan' | 'mpv' | 'van';

export interface PaintOption {
  id: string;
  code: string;
  name: string;
  hex: string;
  metallic: number;
  roughness: number;
  roofHex?: string;
}

export interface VariantSpec {
  id: string;
  code: string;
  name: string;
  fuel: 'Petrol' | 'Smart Hybrid' | 'S-CNG';
  transmission: '5-Speed Manual' | '6-Speed Automatic' | '5-Speed AGS';
  exShowroom: number;
  mileage: string;
  mileageValue: number;
  engineLabel: string;
}

export interface CarHighlight {
  label: string;
  value: string;
  detail: string;
}

export interface CarModel {
  id: string;
  code: string;
  name: string;
  shortName: string;
  segment: string;
  categories: Exclude<CarCategory, 'all'>[];
  archetype: BodyArchetype;
  imageUrl?: string; // Generated studio photography path
  defaultPaintId: string;
  tagline: string;
  seats: number;
  bootSpace: string;
  groundClearance: string;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  wheelbaseMm: number;
  displacement: string;
  cylinders: number;
  maxPower: string;
  peakTorque: string;
  hybridSupport: boolean;
  airbags: number;
  safetyRating: string;
  safetyFeatures: string[];
  infotainment: string;
  interiorTheme: string;
  rearAc: boolean;
  climateControl: string;
  petrolMileageNum: number;
  cngMileageNum: number | null;
  hasHybrid: boolean;
  highwayScore: number;
  cityScore: number;
  exchangeBonus: number;
  corporateDiscount: number;
  variants: VariantSpec[];
  highlights: CarHighlight[];
}

export interface GenuineAccessory {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'Interior' | 'Protection' | 'Technology' | 'Exterior';
}

export interface CustomerReview {
  id: string;
  name: string;
  locality: string;
  carBought: string;
  rating: number;
  quote: string;
  date: string;
}

export const DEALERSHIP_INFO = {
  name: 'Lahoti Motors',
  brand: 'Maruti Suzuki ARENA',
  addressLine1: 'Sl. No. 50/51, Pratap Nagar',
  addressLine2: 'Udgir / Naubad Road, KIADB Area',
  city: 'Bidar, Karnataka – 585402',
  salesPhone: '+91 94808 25004',
  enquiryPhone: '+91 80374 60831',
  servicePhone: '+91 84822 32884',
  whatsappNumber: '919480825004',
  hours: 'Mon – Sun: 9:30 AM – 7:30 PM',
  serviceHours: 'Mon – Sat: 9:00 AM – 6:30 PM',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Lahoti+Motors+Maruti+Suzuki+ARENA+Pratap+Nagar+Naubad+Road+Bidar+Karnataka+585402',
  regions: ['Bidar', 'Gulbarga (Kalaburagi)', 'Yadgir'],
  localities: [
    'Pratap Nagar / Naubad',
    'Gumpa & Old City',
    'Udgir Road & Chidri',
    'Kailash Nagar',
    'Bhalki Road',
    'Humnabad Town',
    'Basavakalyan',
    'Aurad',
    'Kalaburagi (Gulbarga) City',
    'Yadgir Town',
  ],
};

export const HERO_SHOWROOM_IMAGE = '/assets/aistudio/lahoti__07985d61.jpeg';

export const PAINT_OPTIONS: PaintOption[] = [
  { id: 'pearl-white', code: 'WHT', name: 'Pearl Arctic White', hex: '#F3F4F6', metallic: 0.25, roughness: 0.22 },
  { id: 'sizzling-red', code: 'RED', name: 'Sizzling Red', hex: '#B91C1C', metallic: 0.65, roughness: 0.2 },
  { id: 'splendid-silver', code: 'SLV', name: 'Splendid Silver', hex: '#CBD0D6', metallic: 0.85, roughness: 0.18 },
  { id: 'magma-grey', code: 'GRY', name: 'Magma Grey', hex: '#4B5059', metallic: 0.78, roughness: 0.22 },
  { id: 'celestial-blue', code: 'BLU', name: 'Celestial Blue', hex: '#1D4E89', metallic: 0.75, roughness: 0.2 },
];

export const ALLOY_OPTIONS = [
  { id: 'machined', name: 'Precision-Cut Machined', color: '#D4D8DF', accent: '#1E222B' },
  { id: 'matte-black', name: 'Matte Black Sport', color: '#1F232A', accent: '#B89B72' },
] as const;

export type AlloyStyleId = (typeof ALLOY_OPTIONS)[number]['id'];

export const GENUINE_ACCESSORIES: GenuineAccessory[] = [
  {
    id: 'leatherette-seats',
    name: 'Leatherette Seat Covers',
    description: 'Precision-stitched dual-tone upholstery with perforated inserts',
    price: 12900,
    category: 'Interior',
  },
  {
    id: '3d-floor-mats',
    name: '3D All-Weather Floor Mats',
    description: 'Raised-edge molded cabin and boot mats for Bidar monsoon roads',
    price: 4200,
    category: 'Protection',
  },
  {
    id: 'dual-dashcam',
    name: 'Dual HD Dashcam',
    description: 'Front & rear night-vision recorder with parking impact sensor',
    price: 10500,
    category: 'Technology',
  },
  {
    id: 'chrome-kit',
    name: 'Signature Chrome Kit',
    description: 'Grille garnish, ORVM blades, window beltline & door handle accents',
    price: 8400,
    category: 'Exterior',
  },
];

export const CATEGORY_TABS: { id: CarCategory; label: string }[] = [
  { id: 'all', label: 'All Models' },
  { id: 'suv', label: 'SUV & Micro-SUV' },
  { id: 'hatchback', label: 'Hatchback' },
  { id: 'sedan-mpv', label: 'Sedan & MPV' },
  { id: 'cng', label: 'S-CNG' },
];

export const ARENA_MODELS: CarModel[] = [
  {
    id: 'brezza',
    code: 'BRZ',
    name: 'Brezza',
    shortName: 'Brezza',
    segment: 'Compact Urban SUV',
    categories: ['suv', 'cng'],
    archetype: 'suv',
    imageUrl: '/src/assets/images/car_brezza_studio_1797764316259.jpg',
    defaultPaintId: 'pearl-white',
    tagline: 'Commanding stance paired with Smart Hybrid efficiency for Bidar highways.',
    seats: 5,
    bootSpace: '328 L',
    groundClearance: '198 mm',
    lengthMm: 3995,
    widthMm: 1790,
    heightMm: 1685,
    wheelbaseMm: 2500,
    displacement: '1462 cc',
    cylinders: 4,
    maxPower: '103 PS @ 6000 rpm',
    peakTorque: '137 Nm @ 4400 rpm',
    hybridSupport: true,
    airbags: 6,
    safetyRating: '4-Star Platform',
    safetyFeatures: ['6 Airbags Standard', 'ESP with Hill Hold', 'ABS + EBD + BA', '360° Surround View', 'ISOFIX Child Anchors'],
    infotainment: '9" SmartPlay Pro+ HD',
    interiorTheme: 'Black & Warm Espresso Dual-Tone',
    rearAc: true,
    climateControl: 'Automatic Climate Control',
    petrolMileageNum: 19.8,
    cngMileageNum: 25.51,
    hasHybrid: true,
    highwayScore: 95,
    cityScore: 84,
    exchangeBonus: 15000,
    corporateDiscount: 10000,
    variants: [
      { id: 'lxi', code: 'LXI', name: 'LXi', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 834000, mileage: '17.38 km/l', mileageValue: 17.38, engineLabel: '1.5L K15C' },
      { id: 'vxi', code: 'VXI', name: 'VXi Smart Hybrid', fuel: 'Smart Hybrid', transmission: '5-Speed Manual', exShowroom: 969500, mileage: '19.89 km/l', mileageValue: 19.89, engineLabel: '1.5L K15C SHVS' },
      { id: 'zxi-plus', code: 'ZXI', name: 'ZXi+ AT Smart Hybrid', fuel: 'Smart Hybrid', transmission: '6-Speed Automatic', exShowroom: 1398000, mileage: '19.80 km/l', mileageValue: 19.8, engineLabel: '1.5L K15C SHVS' },
      { id: 'vxi-cng', code: 'CNG', name: 'VXi S-CNG', fuel: 'S-CNG', transmission: '5-Speed Manual', exShowroom: 1064500, mileage: '25.51 km/kg', mileageValue: 25.51, engineLabel: '1.5L Bi-Fuel CNG' },
    ],
    highlights: [
      { label: 'Certified Mileage', value: '19.89 km/l', detail: '25.51 km/kg on S-CNG' },
      { label: 'Engine & Power', value: '1.5L K15C SHVS', detail: '103 PS · 137 Nm Torque' },
      { label: 'Safety & Build', value: '6 Airbags', detail: 'ESP · Hill Hold · 360° Cam' },
      { label: 'Space & Comfort', value: '5-Seater · 328 L', detail: 'Rear AC · 198 mm Clearance' },
      { label: 'Easy Monthly EMI', value: 'From ₹13,990/mo', detail: 'Estimate in Bidar' },
    ],
  },
  {
    id: 'swift',
    code: 'SWF',
    name: 'All-New Swift',
    shortName: 'Swift',
    segment: 'Sporty Compact Hatchback',
    categories: ['hatchback', 'cng'],
    archetype: 'hatchback',
    imageUrl: '/src/assets/images/car_swift_studio_1797764316943.jpg',
    defaultPaintId: 'sizzling-red',
    tagline: 'Agile new Z-Series 1.2L engineering built for spirited daily driving.',
    seats: 5,
    bootSpace: '265 L',
    groundClearance: '163 mm',
    lengthMm: 3860,
    widthMm: 1735,
    heightMm: 1520,
    wheelbaseMm: 2450,
    displacement: '1197 cc',
    cylinders: 3,
    maxPower: '81.6 PS @ 5700 rpm',
    peakTorque: '111.7 Nm @ 4300 rpm',
    hybridSupport: false,
    airbags: 6,
    safetyRating: '6 Airbags Std.',
    safetyFeatures: ['6 Airbags Standard', 'HEARTECT Frame', 'ESP & Hill Hold Assist', 'Reverse Parking Camera', 'Three-Point Seatbelts'],
    infotainment: '9" SmartPlay Pro+ Wireless',
    interiorTheme: 'Obsidian Sport with Satin Silver Trim',
    rearAc: true,
    climateControl: 'Automatic Climate Control',
    petrolMileageNum: 25.75,
    cngMileageNum: 32.85,
    hasHybrid: false,
    highwayScore: 86,
    cityScore: 97,
    exchangeBonus: 15000,
    corporateDiscount: 8000,
    variants: [
      { id: 'lxi', code: 'LXI', name: 'LXi', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 649000, mileage: '24.80 km/l', mileageValue: 24.8, engineLabel: '1.2L Z12E' },
      { id: 'vxi', code: 'VXI', name: 'VXi', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 729500, mileage: '24.80 km/l', mileageValue: 24.8, engineLabel: '1.2L Z12E' },
      { id: 'zxi-plus', code: 'ZXI', name: 'ZXi+ AGS', fuel: 'Petrol', transmission: '5-Speed AGS', exShowroom: 949500, mileage: '25.75 km/l', mileageValue: 25.75, engineLabel: '1.2L Z12E AGS' },
      { id: 'vxi-cng', code: 'CNG', name: 'VXi S-CNG', fuel: 'S-CNG', transmission: '5-Speed Manual', exShowroom: 819500, mileage: '32.85 km/kg', mileageValue: 32.85, engineLabel: '1.2L Z12E CNG' },
    ],
    highlights: [
      { label: 'Certified Mileage', value: '25.75 km/l', detail: '32.85 km/kg on S-CNG' },
      { label: 'Engine & Power', value: '1.2L Z-Series', detail: '81.6 PS · 111.7 Nm' },
      { label: 'Safety & Build', value: '6 Airbags Std.', detail: 'HEARTECT · ESP · Hill Hold' },
      { label: 'Space & Comfort', value: '5-Seater · 265 L', detail: 'Rear AC · 9" Wireless Screen' },
      { label: 'Easy Monthly EMI', value: 'From ₹10,850/mo', detail: 'Estimate in Bidar' },
    ],
  },
  {
    id: 'dzire',
    code: 'DZR',
    name: 'All-New Dzire',
    shortName: 'Dzire',
    segment: 'Executive Compact Sedan',
    categories: ['sedan-mpv', 'cng'],
    archetype: 'sedan',
    imageUrl: '/src/assets/images/car_dzire_studio_1797764316939.jpg',
    defaultPaintId: 'splendid-silver',
    tagline: 'Refined sedan grace with benchmark 5-star structural reassurance.',
    seats: 5,
    bootSpace: '382 L',
    groundClearance: '163 mm',
    lengthMm: 3995,
    widthMm: 1735,
    heightMm: 1525,
    wheelbaseMm: 2450,
    displacement: '1197 cc',
    cylinders: 3,
    maxPower: '81.6 PS @ 5700 rpm',
    peakTorque: '111.7 Nm @ 4300 rpm',
    hybridSupport: false,
    airbags: 6,
    safetyRating: '5-Star GNCAP',
    safetyFeatures: ['5-Star Global NCAP', '6 Airbags Standard', '360° HD Camera', 'ESP & Hill Hold', 'TPMS Monitoring'],
    infotainment: '9" SmartPlay Pro+ HD',
    interiorTheme: 'Ivory Beige & Walnut Wood Accent',
    rearAc: true,
    climateControl: 'Automatic Climate Control',
    petrolMileageNum: 25.71,
    cngMileageNum: 33.73,
    hasHybrid: false,
    highwayScore: 93,
    cityScore: 91,
    exchangeBonus: 15000,
    corporateDiscount: 9000,
    variants: [
      { id: 'lxi', code: 'LXI', name: 'LXi', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 684000, mileage: '24.79 km/l', mileageValue: 24.79, engineLabel: '1.2L Z12E' },
      { id: 'vxi', code: 'VXI', name: 'VXi', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 784000, mileage: '24.79 km/l', mileageValue: 24.79, engineLabel: '1.2L Z12E' },
      { id: 'zxi-plus', code: 'ZXI', name: 'ZXi+ AGS', fuel: 'Petrol', transmission: '5-Speed AGS', exShowroom: 1019000, mileage: '25.71 km/l', mileageValue: 25.71, engineLabel: '1.2L Z12E AGS' },
      { id: 'vxi-cng', code: 'CNG', name: 'VXi S-CNG', fuel: 'S-CNG', transmission: '5-Speed Manual', exShowroom: 879000, mileage: '33.73 km/kg', mileageValue: 33.73, engineLabel: '1.2L Z12E CNG' },
    ],
    highlights: [
      { label: 'Certified Mileage', value: '25.71 km/l', detail: '33.73 km/kg on S-CNG' },
      { label: 'Engine & Power', value: '1.2L Z-Series', detail: '81.6 PS · Smooth 3-Cyl' },
      { label: 'Safety & Build', value: '5-Star GNCAP', detail: '6 Airbags · ESP · 360° Cam' },
      { label: 'Space & Comfort', value: '5-Seater · 382 L', detail: 'Large Boot · Rear AC' },
      { label: 'Easy Monthly EMI', value: 'From ₹11,420/mo', detail: 'Estimate in Bidar' },
    ],
  },
  {
    id: 'ertiga',
    code: 'ERT',
    name: 'Ertiga',
    shortName: 'Ertiga',
    segment: '7-Seater Family MPV',
    categories: ['sedan-mpv', 'cng'],
    archetype: 'mpv',
    imageUrl: '/src/assets/images/car_ertiga_studio_1797764316896.jpg',
    defaultPaintId: 'magma-grey',
    tagline: 'Generous three-row comfort crafted for Bidar’s extended family journeys.',
    seats: 7,
    bootSpace: '209 L (550 L folded)',
    groundClearance: '185 mm',
    lengthMm: 4395,
    widthMm: 1735,
    heightMm: 1690,
    wheelbaseMm: 2740,
    displacement: '1462 cc',
    cylinders: 4,
    maxPower: '103 PS @ 6000 rpm',
    peakTorque: '136.8 Nm @ 4400 rpm',
    hybridSupport: true,
    airbags: 4,
    safetyRating: 'HEARTECT MPV',
    safetyFeatures: ['4 Airbags (Front+Side)', 'ESP with Hill Hold', 'ABS + EBD + BA', 'ISOFIX Anchors', 'Speed-Sensitive Auto Lock'],
    infotainment: '7" SmartPlay Pro HD',
    interiorTheme: 'Warm Beige & Sculpted Teak Finish',
    rearAc: true,
    climateControl: 'Auto AC + Roof-Mounted Rear AC',
    petrolMileageNum: 20.51,
    cngMileageNum: 26.11,
    hasHybrid: true,
    highwayScore: 96,
    cityScore: 80,
    exchangeBonus: 15000,
    corporateDiscount: 10000,
    variants: [
      { id: 'lxi', code: 'LXI', name: 'LXi (O)', fuel: 'Smart Hybrid', transmission: '5-Speed Manual', exShowroom: 884000, mileage: '20.51 km/l', mileageValue: 20.51, engineLabel: '1.5L K15C SHVS' },
      { id: 'vxi', code: 'VXI', name: 'VXi (O)', fuel: 'Smart Hybrid', transmission: '5-Speed Manual', exShowroom: 998000, mileage: '20.51 km/l', mileageValue: 20.51, engineLabel: '1.5L K15C SHVS' },
      { id: 'zxi-plus', code: 'ZXI', name: 'ZXi+ AT Smart Hybrid', fuel: 'Smart Hybrid', transmission: '6-Speed Automatic', exShowroom: 1313000, mileage: '20.30 km/l', mileageValue: 20.3, engineLabel: '1.5L K15C SHVS' },
      { id: 'vxi-cng', code: 'CNG', name: 'VXi (O) S-CNG', fuel: 'S-CNG', transmission: '5-Speed Manual', exShowroom: 1093000, mileage: '26.11 km/kg', mileageValue: 26.11, engineLabel: '1.5L Bi-Fuel CNG' },
    ],
    highlights: [
      { label: 'Certified Mileage', value: '20.51 km/l', detail: '26.11 km/kg on S-CNG' },
      { label: 'Engine & Power', value: '1.5L K15C SHVS', detail: '103 PS · Smart Hybrid' },
      { label: 'Safety & Build', value: 'ESP + Hill Hold', detail: '4 Airbags · HEARTECT' },
      { label: 'Space & Comfort', value: '7-Seater Flex', detail: 'Roof Rear AC · 2740 mm WB' },
      { label: 'Easy Monthly EMI', value: 'From ₹14,820/mo', detail: 'Estimate in Bidar' },
    ],
  },
  {
    id: 'wagonr',
    code: 'WGR',
    name: 'Wagon R',
    shortName: 'Wagon R',
    segment: 'Tall-Boy Family Hatchback',
    categories: ['hatchback', 'cng'],
    archetype: 'tallboy',
    imageUrl: '/src/assets/images/car_wagonr_studio_1797764317041.jpg',
    defaultPaintId: 'pearl-white',
    tagline: 'Unmatched cabin headroom, effortless entry, and dependable city mileage.',
    seats: 5,
    bootSpace: '341 L',
    groundClearance: '165 mm',
    lengthMm: 3655,
    widthMm: 1620,
    heightMm: 1675,
    wheelbaseMm: 2435,
    displacement: '1197 cc',
    cylinders: 4,
    maxPower: '89.7 PS @ 6000 rpm',
    peakTorque: '113 Nm @ 4400 rpm',
    hybridSupport: false,
    airbags: 2,
    safetyRating: 'HEARTECT Frame',
    safetyFeatures: ['Dual Front Airbags', 'ABS with EBD', 'ESP + Hill Hold (AGS)', 'Rear Parking Sensors', 'Central Locking'],
    infotainment: '7" SmartPlay Studio',
    interiorTheme: 'Dual-Tone Charcoal & Warm Beige',
    rearAc: false,
    climateControl: 'Manual High-Output AC',
    petrolMileageNum: 25.19,
    cngMileageNum: 34.05,
    hasHybrid: false,
    highwayScore: 81,
    cityScore: 95,
    exchangeBonus: 15000,
    corporateDiscount: 6000,
    variants: [
      { id: 'lxi', code: 'LXI', name: 'LXi 1.0L', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 554500, mileage: '24.35 km/l', mileageValue: 24.35, engineLabel: '1.0L K10C' },
      { id: 'vxi', code: 'VXI', name: 'VXi 1.0L', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 599500, mileage: '25.19 km/l', mileageValue: 25.19, engineLabel: '1.0L K10C' },
      { id: 'zxi-plus', code: 'ZXI', name: 'ZXi+ 1.2L AGS', fuel: 'Petrol', transmission: '5-Speed AGS', exShowroom: 737500, mileage: '24.43 km/l', mileageValue: 24.43, engineLabel: '1.2L K12N' },
      { id: 'vxi-cng', code: 'CNG', name: 'VXi S-CNG', fuel: 'S-CNG', transmission: '5-Speed Manual', exShowroom: 689500, mileage: '34.05 km/kg', mileageValue: 34.05, engineLabel: '1.0L K10C CNG' },
    ],
    highlights: [
      { label: 'Certified Mileage', value: '25.19 km/l', detail: '34.05 km/kg on S-CNG' },
      { label: 'Engine & Power', value: '1.0L / 1.2L K-Series', detail: 'Up to 89.7 PS' },
      { label: 'Safety & Build', value: 'HEARTECT + ESP', detail: 'Dual Airbags · ABS+EBD' },
      { label: 'Space & Comfort', value: '5-Seater · 341 L', detail: 'Tall-Boy Easy Ingress' },
      { label: 'Easy Monthly EMI', value: 'From ₹9,280/mo', detail: 'Estimate in Bidar' },
    ],
  },
  {
    id: 'altok10',
    code: 'AK1',
    name: 'Alto K10',
    shortName: 'Alto K10',
    segment: 'Compact City Hatchback',
    categories: ['hatchback', 'cng'],
    archetype: 'hatchback',
    imageUrl: '/src/assets/images/car_altok10_studio_1797764317182.jpg',
    defaultPaintId: 'celestial-blue',
    tagline: 'India’s trusted first-car icon engineered for tight turns and low running costs.',
    seats: 5,
    bootSpace: '214 L',
    groundClearance: '160 mm',
    lengthMm: 3530,
    widthMm: 1490,
    heightMm: 1520,
    wheelbaseMm: 2380,
    displacement: '998 cc',
    cylinders: 3,
    maxPower: '66.6 PS @ 5500 rpm',
    peakTorque: '89 Nm @ 3500 rpm',
    hybridSupport: false,
    airbags: 2,
    safetyRating: 'HEARTECT Frame',
    safetyFeatures: ['Dual Front Airbags', 'ABS with EBD', 'ESP on AGS', 'Reverse Parking Sensors', 'High-Strength Steel'],
    infotainment: '7" SmartPlay Studio',
    interiorTheme: 'Graphite Charcoal with Silver Accent',
    rearAc: false,
    climateControl: 'High-Efficiency AC',
    petrolMileageNum: 24.9,
    cngMileageNum: 33.85,
    hasHybrid: false,
    highwayScore: 72,
    cityScore: 98,
    exchangeBonus: 15000,
    corporateDiscount: 5000,
    variants: [
      { id: 'lxi', code: 'LXI', name: 'Std (O)', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 399000, mileage: '24.39 km/l', mileageValue: 24.39, engineLabel: '1.0L K10C' },
      { id: 'vxi', code: 'VXI', name: 'VXi', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 499500, mileage: '24.39 km/l', mileageValue: 24.39, engineLabel: '1.0L K10C' },
      { id: 'zxi-plus', code: 'ZXI', name: 'VXi+ AGS', fuel: 'Petrol', transmission: '5-Speed AGS', exShowroom: 580000, mileage: '24.90 km/l', mileageValue: 24.9, engineLabel: '1.0L K10C AGS' },
      { id: 'vxi-cng', code: 'CNG', name: 'VXi S-CNG', fuel: 'S-CNG', transmission: '5-Speed Manual', exShowroom: 574000, mileage: '33.85 km/kg', mileageValue: 33.85, engineLabel: '1.0L K10C CNG' },
    ],
    highlights: [
      { label: 'Certified Mileage', value: '24.90 km/l', detail: '33.85 km/kg on S-CNG' },
      { label: 'Engine & Power', value: '1.0L K10C', detail: '66.6 PS · 89 Nm' },
      { label: 'Safety & Build', value: 'HEARTECT Frame', detail: 'Dual Airbags · ABS+EBD' },
      { label: 'Space & Comfort', value: '5-Seater · 214 L', detail: '4.5 m Turning Radius' },
      { label: 'Easy Monthly EMI', value: 'From ₹6,680/mo', detail: 'Estimate in Bidar' },
    ],
  },
  {
    id: 'celerio',
    code: 'CEL',
    name: 'Celerio',
    shortName: 'Celerio',
    segment: 'Ultra-Efficient Hatchback',
    categories: ['hatchback', 'cng'],
    archetype: 'hatchback',
    imageUrl: '/src/assets/images/car_celerio_studio_1797764918226.jpg',
    defaultPaintId: 'splendid-silver',
    tagline: 'Aerodynamic fluidity delivering India’s highest petrol mileage figure.',
    seats: 5,
    bootSpace: '313 L',
    groundClearance: '170 mm',
    lengthMm: 3695,
    widthMm: 1655,
    heightMm: 1555,
    wheelbaseMm: 2435,
    displacement: '998 cc',
    cylinders: 3,
    maxPower: '66.6 PS @ 5500 rpm',
    peakTorque: '89 Nm @ 3500 rpm',
    hybridSupport: false,
    airbags: 2,
    safetyRating: 'HEARTECT Frame',
    safetyFeatures: ['Dual Front Airbags', 'Hill Hold Assist', 'ABS with EBD', 'Engine Idle Start-Stop', 'Rear Sensors'],
    infotainment: '7" SmartPlay Studio',
    interiorTheme: 'All-Black Ergonomic Urban Trim',
    rearAc: false,
    climateControl: 'Manual AC with Heater',
    petrolMileageNum: 26.68,
    cngMileageNum: 34.43,
    hasHybrid: false,
    highwayScore: 79,
    cityScore: 96,
    exchangeBonus: 15000,
    corporateDiscount: 6000,
    variants: [
      { id: 'lxi', code: 'LXI', name: 'LXi', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 536500, mileage: '25.24 km/l', mileageValue: 25.24, engineLabel: '1.0L K10C' },
      { id: 'vxi', code: 'VXI', name: 'VXi', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 583500, mileage: '25.24 km/l', mileageValue: 25.24, engineLabel: '1.0L K10C' },
      { id: 'zxi-plus', code: 'ZXI', name: 'ZXi+ AGS', fuel: 'Petrol', transmission: '5-Speed AGS', exShowroom: 704500, mileage: '26.68 km/l', mileageValue: 26.68, engineLabel: '1.0L K10C AGS' },
      { id: 'vxi-cng', code: 'CNG', name: 'VXi S-CNG', fuel: 'S-CNG', transmission: '5-Speed Manual', exShowroom: 673500, mileage: '34.43 km/kg', mileageValue: 34.43, engineLabel: '1.0L K10C CNG' },
    ],
    highlights: [
      { label: 'Certified Mileage', value: '26.68 km/l', detail: '34.43 km/kg on S-CNG' },
      { label: 'Engine & Power', value: '1.0L DualJet', detail: '66.6 PS · Idle Start-Stop' },
      { label: 'Safety & Build', value: 'Hill Hold + ESP', detail: 'Dual Airbags · HEARTECT' },
      { label: 'Space & Comfort', value: '5-Seater · 313 L', detail: '170 mm Clearance' },
      { label: 'Easy Monthly EMI', value: 'From ₹8,980/mo', detail: 'Estimate in Bidar' },
    ],
  },
  {
    id: 'spresso',
    code: 'SPR',
    name: 'S-Presso',
    shortName: 'S-Presso',
    segment: 'Bold Micro-SUV',
    categories: ['suv', 'cng'],
    archetype: 'micro-suv',
    imageUrl: '/src/assets/images/car_spresso_studio_1797764919891.jpg',
    defaultPaintId: 'magma-grey',
    tagline: 'High SUV seating command packaged for nimble urban exploration.',
    seats: 5,
    bootSpace: '270 L',
    groundClearance: '180 mm',
    lengthMm: 3565,
    widthMm: 1520,
    heightMm: 1567,
    wheelbaseMm: 2380,
    displacement: '998 cc',
    cylinders: 3,
    maxPower: '66.6 PS @ 5500 rpm',
    peakTorque: '89 Nm @ 3500 rpm',
    hybridSupport: false,
    airbags: 2,
    safetyRating: 'HEARTECT Frame',
    safetyFeatures: ['Dual Front Airbags', 'ESP with Hill Hold', 'ABS with EBD', 'High Command View', 'Rear Sensors'],
    infotainment: '7" SmartPlay Studio',
    interiorTheme: 'Graphite with Dynamic Center Dial',
    rearAc: false,
    climateControl: 'High-Output Manual AC',
    petrolMileageNum: 25.3,
    cngMileageNum: 32.73,
    hasHybrid: false,
    highwayScore: 76,
    cityScore: 95,
    exchangeBonus: 15000,
    corporateDiscount: 5000,
    variants: [
      { id: 'lxi', code: 'LXI', name: 'Std', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 426500, mileage: '24.12 km/l', mileageValue: 24.12, engineLabel: '1.0L K10C' },
      { id: 'vxi', code: 'VXI', name: 'VXi', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 521500, mileage: '24.76 km/l', mileageValue: 24.76, engineLabel: '1.0L K10C' },
      { id: 'zxi-plus', code: 'ZXI', name: 'VXi+ (O) AGS', fuel: 'Petrol', transmission: '5-Speed AGS', exShowroom: 599500, mileage: '25.30 km/l', mileageValue: 25.3, engineLabel: '1.0L K10C AGS' },
      { id: 'vxi-cng', code: 'CNG', name: 'VXi S-CNG', fuel: 'S-CNG', transmission: '5-Speed Manual', exShowroom: 611500, mileage: '32.73 km/kg', mileageValue: 32.73, engineLabel: '1.0L K10C CNG' },
    ],
    highlights: [
      { label: 'Certified Mileage', value: '25.30 km/l', detail: '32.73 km/kg on S-CNG' },
      { label: 'Engine & Power', value: '1.0L K10C', detail: '66.6 PS · 89 Nm' },
      { label: 'Safety & Build', value: 'ESP + Hill Hold', detail: 'Dual Airbags · HEARTECT' },
      { label: 'Space & Comfort', value: '5-Seater · 270 L', detail: '180 mm Ground Clearance' },
      { label: 'Easy Monthly EMI', value: 'From ₹7,140/mo', detail: 'Estimate in Bidar' },
    ],
  },
  {
    id: 'eeco',
    code: 'ECO',
    name: 'Eeco',
    shortName: 'Eeco',
    segment: 'Multi-Purpose Utility Van',
    categories: ['sedan-mpv', 'cng'],
    archetype: 'van',
    imageUrl: '/src/assets/images/car_eeco_studio_1797764920085.jpg',
    defaultPaintId: 'pearl-white',
    tagline: 'Versatile 5- and 7-seater utility built for families and growing Bidar businesses.',
    seats: 7,
    bootSpace: '540 L (5-Seater)',
    groundClearance: '160 mm',
    lengthMm: 3675,
    widthMm: 1475,
    heightMm: 1825,
    wheelbaseMm: 2350,
    displacement: '1197 cc',
    cylinders: 4,
    maxPower: '80.76 PS @ 6000 rpm',
    peakTorque: '104.4 Nm @ 3000 rpm',
    hybridSupport: false,
    airbags: 2,
    safetyRating: 'Dual Airbags Std.',
    safetyFeatures: ['Dual Front Airbags', 'ABS with EBD', 'Reverse Parking Sensors', 'Engine Immobilizer', 'Child Locks on Sliding Doors'],
    infotainment: 'Digital Instrument Cluster',
    interiorTheme: 'Durable Dual-Tone Charcoal Utility',
    rearAc: false,
    climateControl: 'High-Capacity Front AC',
    petrolMileageNum: 19.71,
    cngMileageNum: 26.78,
    hasHybrid: false,
    highwayScore: 74,
    cityScore: 86,
    exchangeBonus: 15000,
    corporateDiscount: 7000,
    variants: [
      { id: 'lxi', code: 'LXI', name: '5-Seater Std', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 532000, mileage: '19.71 km/l', mileageValue: 19.71, engineLabel: '1.2L K12N' },
      { id: 'vxi', code: 'VXI', name: '5-Seater AC', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 568000, mileage: '19.71 km/l', mileageValue: 19.71, engineLabel: '1.2L K12N' },
      { id: 'zxi-plus', code: '7ST', name: '7-Seater Std', fuel: 'Petrol', transmission: '5-Speed Manual', exShowroom: 561000, mileage: '19.71 km/l', mileageValue: 19.71, engineLabel: '1.2L K12N' },
      { id: 'vxi-cng', code: 'CNG', name: '5-Seater AC S-CNG', fuel: 'S-CNG', transmission: '5-Speed Manual', exShowroom: 658000, mileage: '26.78 km/kg', mileageValue: 26.78, engineLabel: '1.2L K12N CNG' },
    ],
    highlights: [
      { label: 'Certified Mileage', value: '19.71 km/l', detail: '26.78 km/kg on S-CNG' },
      { label: 'Engine & Power', value: '1.2L K12N', detail: '80.76 PS · 104.4 Nm' },
      { label: 'Safety & Build', value: 'Dual Airbags', detail: 'ABS + EBD · Immobilizer' },
      { label: 'Space & Comfort', value: '5 or 7-Seater', detail: '540 L Cargo · Sliding Doors' },
      { label: 'Easy Monthly EMI', value: 'From ₹8,910/mo', detail: 'Estimate in Bidar' },
    ],
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    name: 'Priya Gupta',
    locality: 'Kailash Nagar, Bidar',
    carBought: 'Brezza ZXi+',
    rating: 5,
    quote:
      'From the transparent Karnataka RTO breakdown to the doorstep test drive on Naubad Road, the entire handover felt dignified and stress-free. Our Brezza was delivered spotless right on time for the puja.',
    date: 'February 2026',
  },
  {
    id: 'rev-2',
    name: 'Vaibhav',
    locality: 'Gumpa Area, Bidar',
    carBought: 'All-New Swift ZXi+',
    rating: 5,
    quote:
      'Lahoti Motors gave me a very fair True Value price for my old hatchback plus the exchange bonus. No hidden charges anywhere, and the sales team patiently walked my parents through every safety feature.',
    date: 'January 2026',
  },
  {
    id: 'rev-3',
    name: 'Kajal',
    locality: 'Udgir Road, Bidar',
    carBought: 'All-New Dzire VXi S-CNG',
    rating: 5,
    quote:
      'We commute weekly between Bidar and Kalaburagi, and the team showed us the real 5-year S-CNG savings math before we booked. First service pickup from home was punctual and polite.',
    date: 'December 2025',
  },
  {
    id: 'rev-4',
    name: 'Swapnil',
    locality: 'Humnabad, Bidar District',
    carBought: 'Ertiga VXi (O)',
    rating: 5,
    quote:
      'Best family buying experience in North Karnataka. They arranged the loan paperwork quickly, explained the warranty clearly, and the Naubad showroom hospitality genuinely stood out.',
    date: 'November 2025',
  },
];

/**
 * Computes indicative Karnataka (Bidar KA-38) lifetime road tax & registration + insurance breakdown.
 */
export function calculateKarnatakaOnRoad(params: {
  exShowroom: number;
  accessoriesTotal: number;
  includeExchangeBonus: boolean;
  exchangeBonusAmount: number;
  includeCorporate: boolean;
  corporateDiscountAmount: number;
  tradeInValue?: number;
}) {
  const {
    exShowroom,
    accessoriesTotal,
    includeExchangeBonus,
    exchangeBonusAmount,
    includeCorporate,
    corporateDiscountAmount,
    tradeInValue = 0,
  } = params;

  // Indicative Karnataka private vehicle road tax slabs
  let rtoRate = 0.13;
  if (exShowroom > 1000000 && exShowroom <= 2000000) rtoRate = 0.17;
  else if (exShowroom > 500000) rtoRate = 0.14;

  const rtoCharges = Math.round(exShowroom * rtoRate) + 4500; // includes registration & HSRP
  const insurance = Math.round(exShowroom * 0.036 + 10500); // 1yr OD + 3yr TP + Zero Dep estimate
  const fastagAndMisc = 1800;

  const grossTotal = exShowroom + rtoCharges + insurance + fastagAndMisc + accessoriesTotal;
  const exchangeSavings = includeExchangeBonus ? exchangeBonusAmount : 0;
  const corporateSavings = includeCorporate ? corporateDiscountAmount : 0;
  const netOnRoad = Math.max(0, grossTotal - exchangeSavings - corporateSavings);
  const netPayableAfterTradeIn = Math.max(0, netOnRoad - tradeInValue);

  return {
    exShowroom,
    rtoRatePercent: Math.round(rtoRate * 100),
    rtoCharges,
    insurance,
    fastagAndMisc,
    accessoriesTotal,
    exchangeSavings,
    corporateSavings,
    grossTotal,
    netOnRoad,
    tradeInValue,
    netPayableAfterTradeIn,
  };
}

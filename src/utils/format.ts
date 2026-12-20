import { DEALERSHIP_INFO } from '../data/arenaCatalog';

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  return '₹' + rounded.toLocaleString('en-IN');
}

export function formatLakhs(amount: number): string {
  return `₹${(amount / 100000).toFixed(2)} Lakh`;
}

export function calculateMonthlyEMI(principal: number, annualRatePercent: number, tenureYears: number): number {
  if (principal <= 0 || tenureYears <= 0) return 0;
  const monthlyRate = annualRatePercent / 12 / 100;
  const months = tenureYears * 12;
  if (monthlyRate === 0) return Math.round(principal / months);
  const factor = Math.pow(1 + monthlyRate, months);
  return Math.round((principal * monthlyRate * factor) / (factor - 1));
}

export function generateBuildCode(modelCode: string, variantCode: string, paintCode: string, alloyId: string): string {
  const wheelCode = alloyId === 'matte-black' ? 'BLK' : 'MCH';
  return `LM-${modelCode}-${variantCode}-${paintCode}-${wheelCode}`;
}

export function buildWhatsAppQuoteUrl(params: {
  modelName: string;
  variantName: string;
  paintName: string;
  alloyName: string;
  buildCode: string;
  onRoadPrice: number;
  accessories: string[];
  exchangeIncluded: boolean;
  corporateIncluded: boolean;
}): string {
  const lines = [
    `Hello Lahoti Motors (Naubad Road, Bidar),`,
    ``,
    `I configured my Maruti Suzuki ARENA vehicle on the Digital Showroom:`,
    `• Model: ${params.modelName} (${params.variantName})`,
    `• Colour: ${params.paintName}`,
    `• Alloy Wheels: ${params.alloyName}`,
    `• Accessories: ${params.accessories.length > 0 ? params.accessories.join(', ') : 'Standard'}`,
    `• Exchange Bonus: ${params.exchangeIncluded ? 'Applied (₹15,000)' : 'Not Applied'}`,
    `• Corporate/CSD: ${params.corporateIncluded ? 'Applied' : 'Not Applied'}`,
    `• Indicative Bidar On-Road: ${formatINR(params.onRoadPrice)}`,
    `• Build Code: ${params.buildCode}`,
    ``,
    `Please share final availability, delivery timeline, and best offer for Bidar.`,
  ];
  return `https://wa.me/${DEALERSHIP_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildWhatsAppGarageUrl(
  builds: {
    modelName: string;
    variantName: string;
    paintName: string;
    alloyName: string;
    buildCode: string;
    netOnRoad: number;
  }[]
): string {
  const lines = [
    `Hello Lahoti Motors (Naubad Road, Bidar),`,
    ``,
    `Here are my ${builds.length} saved builds from your Digital Showroom Garage for comparison & best offer:`,
    ``,
    ...builds.flatMap((b, i) => [
      `${i + 1}. ${b.modelName} — ${b.variantName}`,
      `   Colour: ${b.paintName} · Wheels: ${b.alloyName}`,
      `   Build Code: ${b.buildCode}`,
      `   Est. Bidar On-Road: ${formatINR(b.netOnRoad)}`,
      ``,
    ]),
    `Please share current availability, exchange value & best delivery timeline in Bidar.`,
  ];
  return `https://wa.me/${DEALERSHIP_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function isValidIndianPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(digits) || (digits.length === 12 && digits.startsWith('91') && /^[6-9]\d{9}$/.test(digits.slice(2)));
}

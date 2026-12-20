export interface YardAvailability {
  status: 'in-stock' | 'limited' | 'factory-order';
  headline: string;
  timeline: string;
  unitsText: string;
}

/**
 * Realistic deterministic Bidar Naubad Road yard stock lookup keyed by model, variant, and paint.
 */
export function getBidarYardStock(modelId: string, variantId: string, paintId: string): YardAvailability {
  const key = `${modelId}-${variantId}-${paintId}`;
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % 1000;
  }

  const popularPaint = paintId === 'pearl-white' || paintId === 'splendid-silver' || paintId === 'magma-grey';
  const score = (hash % 10) + (popularPaint ? 2 : 0) + (variantId === 'vxi' || variantId === 'zxi-plus' ? 1 : 0);

  if (score >= 8) {
    return {
      status: 'in-stock',
      headline: 'Available at Naubad Road Yard',
      timeline: '48-Hr Express Delivery',
      unitsText: `${(hash % 3) + 2} units ready for PDI`,
    };
  }
  if (score >= 4) {
    return {
      status: 'limited',
      headline: 'In Transit to Bidar Yard',
      timeline: '4–6 Days Delivery',
      unitsText: '1 allocation open this week',
    };
  }
  return {
    status: 'factory-order',
    headline: '2-Week Factory Order',
    timeline: 'Est. 14 Days Allotment',
    unitsText: 'Priority booking available',
  };
}

export function getBootCapacities(modelId: string): { standardL: number; foldedL: number; canFold: boolean } {
  switch (modelId) {
    case 'brezza':
      return { standardL: 328, foldedL: 780, canFold: true };
    case 'swift':
      return { standardL: 265, foldedL: 640, canFold: true };
    case 'dzire':
      return { standardL: 382, foldedL: 382, canFold: false };
    case 'ertiga':
      return { standardL: 209, foldedL: 550, canFold: true };
    case 'wagonr':
      return { standardL: 341, foldedL: 740, canFold: true };
    case 'altok10':
      return { standardL: 214, foldedL: 520, canFold: true };
    case 'celerio':
      return { standardL: 313, foldedL: 690, canFold: true };
    case 'spresso':
      return { standardL: 270, foldedL: 580, canFold: true };
    case 'eeco':
      return { standardL: 540, foldedL: 920, canFold: true };
    default:
      return { standardL: 300, foldedL: 650, canFold: true };
  }
}

export const HIGHWAY_ROUTES = [
  { id: 'hyd', label: 'Bidar → Hyderabad', oneWayKm: 145, note: 'NH-65 Expressway' },
  { id: 'klb', label: 'Bidar → Gulbarga', oneWayKm: 115, note: 'SH-15 Direct' },
  { id: 'blr', label: 'Bidar → Bengaluru', oneWayKm: 690, note: 'NH-44 Highway' },
] as const;

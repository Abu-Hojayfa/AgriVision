/**
 * Reference data for the farmer tools: fertiliser plans, market prices,
 * outbreak alerts and crop risk calendars.
 *
 * Fertiliser rates follow the Bangladesh Fertiliser Recommendation Guide
 * (FRG) pattern per decimal of land and are guidance for the demo pilot —
 * the screen always tells the farmer to confirm with the SAAO, because the
 * right dose depends on a soil test. Market prices and outbreak alerts are
 * sample pilot data, labelled as such in the UI.
 */

export interface FertiliserPlan {
  crop: string;
  season: string;
  items: { name: string; perDecimalKg: number; timing: string }[];
}

export const FERTILISER_PLANS: FertiliserPlan[] = [
  {
    crop: 'Rice (Boro)',
    season: 'Nov – Apr',
    items: [
      { name: 'Urea', perDecimalKg: 1.1, timing: '3 splits: basal, tillering, panicle initiation' },
      { name: 'TSP', perDecimalKg: 0.45, timing: 'All at final land preparation' },
      { name: 'MoP', perDecimalKg: 0.5, timing: 'Basal + second split with urea' },
      { name: 'Gypsum', perDecimalKg: 0.45, timing: 'At final land preparation' },
      { name: 'Zinc sulphate', perDecimalKg: 0.04, timing: 'Basal, if zinc deficiency seen before' },
    ],
  },
  {
    crop: 'Rice (Aman)',
    season: 'Jun – Nov',
    items: [
      { name: 'Urea', perDecimalKg: 0.85, timing: '3 splits after transplanting' },
      { name: 'TSP', perDecimalKg: 0.4, timing: 'All at final land preparation' },
      { name: 'MoP', perDecimalKg: 0.35, timing: 'Basal + second split' },
      { name: 'Gypsum', perDecimalKg: 0.4, timing: 'At final land preparation' },
    ],
  },
  {
    crop: 'Potato',
    season: 'Nov – Feb',
    items: [
      { name: 'Urea', perDecimalKg: 1.35, timing: 'Half basal, half at earthing-up (30–35 days)' },
      { name: 'TSP', perDecimalKg: 0.9, timing: 'All basal in the furrow' },
      { name: 'MoP', perDecimalKg: 1.0, timing: 'All basal in the furrow' },
      { name: 'Cow dung / compost', perDecimalKg: 40, timing: 'During land preparation' },
    ],
  },
  {
    crop: 'Tomato',
    season: 'Oct – Feb',
    items: [
      { name: 'Urea', perDecimalKg: 1.1, timing: '3 splits: basal, 25 and 45 days' },
      { name: 'TSP', perDecimalKg: 0.8, timing: 'All basal' },
      { name: 'MoP', perDecimalKg: 0.7, timing: 'Basal + one split at flowering' },
      { name: 'Cow dung / compost', perDecimalKg: 50, timing: 'During land preparation' },
    ],
  },
  {
    crop: 'Maize',
    season: 'Nov – Apr',
    items: [
      { name: 'Urea', perDecimalKg: 1.8, timing: '3 splits: basal, 30 and 55 days' },
      { name: 'TSP', perDecimalKg: 1.0, timing: 'All basal' },
      { name: 'MoP', perDecimalKg: 0.8, timing: 'All basal' },
      { name: 'Gypsum', perDecimalKg: 0.6, timing: 'All basal' },
    ],
  },
];

export interface MarketPrice {
  item: string;
  unit: string;
  priceBdt: number;
  changePct: number; // vs yesterday
}

export const MARKET_PRICES: MarketPrice[] = [
  { item: 'Rice (coarse)', unit: 'kg', priceBdt: 52, changePct: 1.9 },
  { item: 'Potato', unit: 'kg', priceBdt: 28, changePct: -6.7 },
  { item: 'Tomato', unit: 'kg', priceBdt: 45, changePct: 12.5 },
  { item: 'Onion', unit: 'kg', priceBdt: 68, changePct: -2.9 },
  { item: 'Brinjal', unit: 'kg', priceBdt: 55, changePct: 0 },
  { item: 'Green chilli', unit: 'kg', priceBdt: 120, changePct: 20 },
  { item: 'Cauliflower', unit: 'piece', priceBdt: 30, changePct: -14.3 },
  { item: 'Banana', unit: 'dozen', priceBdt: 90, changePct: 2.3 },
];

export interface OutbreakAlert {
  id: string;
  disease: string;
  crop: string;
  area: string;
  distanceKm: number;
  reports: number;
  daysAgo: number;
  risk: 'severe' | 'high' | 'medium';
  advice: string;
}

export const OUTBREAK_ALERTS: OutbreakAlert[] = [
  {
    id: 'ob-1',
    disease: 'Late Blight',
    crop: 'Potato',
    area: 'Shibganj',
    distanceKm: 6.2,
    reports: 14,
    daysAgo: 2,
    risk: 'severe',
    advice: 'Inspect the underside of lower leaves daily. Cool, wet nights favour spread — spray protectant before rain if your field shows first spots.',
  },
  {
    id: 'ob-2',
    disease: 'Rice Blast',
    crop: 'Rice',
    area: 'Bogura Sadar',
    distanceKm: 2.8,
    reports: 8,
    daysAgo: 4,
    risk: 'high',
    advice: 'Check leaf blades for spindle-shaped spots with grey centres. Avoid excess urea — it makes blast worse.',
  },
  {
    id: 'ob-3',
    disease: 'Fall Armyworm',
    crop: 'Maize',
    area: 'Kahaloo',
    distanceKm: 9.5,
    reports: 5,
    daysAgo: 6,
    risk: 'medium',
    advice: 'Look for ragged holes and sawdust-like frass in the whorl, early morning. Hand-pick larvae on small plots.',
  },
];

export interface CropRiskWindow {
  crop: string;
  windows: { label: string; stage: string; watchFor: string }[];
}

export const CROP_CALENDARS: CropRiskWindow[] = [
  {
    crop: 'Rice (Boro)',
    windows: [
      { label: 'Days 20–35', stage: 'Tillering', watchFor: 'Stem borer, leaf folder. Keep water level steady.' },
      { label: 'Days 45–60', stage: 'Panicle initiation', watchFor: 'Blast on leaves if nights turn cool and dewy.' },
      { label: 'Days 65–85', stage: 'Heading / flowering', watchFor: 'Neck blast and false smut. Do not let the field dry out.' },
      { label: 'Days 90+', stage: 'Grain filling', watchFor: 'Brown spot on poor soils; bacterial leaf blight after storms.' },
    ],
  },
  {
    crop: 'Potato',
    windows: [
      { label: 'Days 15–25', stage: 'Emergence', watchFor: 'Cutworm damage at the stem base.' },
      { label: 'Days 30–45', stage: 'Canopy closing', watchFor: 'Early blight first — dark concentric spots on older leaves.' },
      { label: 'Days 45–70', stage: 'Tuber bulking', watchFor: 'Late blight risk peaks in fog and dew. Inspect twice a week.' },
      { label: 'Days 70+', stage: 'Maturity', watchFor: 'Stop irrigation; haulms should dry before harvest.' },
    ],
  },
  {
    crop: 'Tomato',
    windows: [
      { label: 'Days 15–30', stage: 'Vegetative', watchFor: 'Damping-off and leaf curl virus — control whitefly early.' },
      { label: 'Days 35–55', stage: 'Flowering', watchFor: 'Early blight and bacterial wilt. Mulch to stop soil splash.' },
      { label: 'Days 55–80', stage: 'Fruiting', watchFor: 'Fruit borer and late blight. Remove damaged fruit from the field.' },
    ],
  },
  {
    crop: 'Maize',
    windows: [
      { label: 'Days 10–25', stage: 'Seedling', watchFor: 'Fall armyworm enters from this stage — scout the whorl.' },
      { label: 'Days 30–50', stage: 'Knee-high to tasseling', watchFor: 'Armyworm peak; turcicum leaf blight in humid spells.' },
      { label: 'Days 55+', stage: 'Cob filling', watchFor: 'Cob rot after heavy rain; keep drainage open.' },
    ],
  },
];

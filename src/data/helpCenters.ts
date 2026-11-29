/**
 * Nearby-help directory for the Bogura pilot area.
 *
 * The call-centre number is the real national service (Krishi Call Centre,
 * run by the Agriculture Information Service / DAE). The local entries are
 * representative pilot data — replace with verified listings per upazila
 * before launch; the shape is what the UI depends on.
 */

export const KRISHI_CALL_CENTRE = {
  number: '16123',
  hours: '9 AM – 5 PM, Sat–Thu',
  note: 'Government agriculture helpline — advice on crops, pests, fertiliser and livestock at a reduced call rate.',
};

export interface HelpPlace {
  id: string;
  kind: 'office' | 'officer' | 'dealer' | 'clinic';
  name: string;
  detail: string;
  distanceKm: number;
  phone: string | null;
  mapQuery: string;
}

export const HELP_PLACES: HelpPlace[] = [
  {
    id: 'uao-bogura-sadar',
    kind: 'office',
    name: 'Upazila Agriculture Office, Bogura Sadar',
    detail: 'Department of Agricultural Extension — free advice, disease confirmation, subsidy information.',
    distanceKm: 2.4,
    phone: null,
    mapQuery: 'Upazila Agriculture Office Bogura Sadar',
  },
  {
    id: 'saao-template',
    kind: 'officer',
    name: 'Your Union SAAO',
    detail: 'The Sub-Assistant Agriculture Officer for your union visits farms in your area. Reach them through the Union Parishad office.',
    distanceKm: 0.8,
    phone: null,
    mapQuery: 'Union Parishad office near me',
  },
  {
    id: 'clinic-template',
    kind: 'clinic',
    name: 'Plant Clinic Day — Bogura Sadar',
    detail: 'Bring a diseased plant sample; extension staff diagnose on the spot. Held on market days at the upazila office.',
    distanceKm: 2.4,
    phone: null,
    mapQuery: 'Upazila Agriculture Office Bogura Sadar',
  },
  {
    id: 'dealer-1',
    kind: 'dealer',
    name: 'Bogura Krishi Bhandar',
    detail: 'Seeds, fertiliser and crop-protection products. Ask for the product by its generic name, not only a brand.',
    distanceKm: 1.6,
    phone: null,
    mapQuery: 'agricultural input shop Bogura',
  },
  {
    id: 'dealer-2',
    kind: 'dealer',
    name: 'Sadar Agro Traders',
    detail: 'Crop-protection products and sprayer parts. Check the registration number on every packet before paying.',
    distanceKm: 3.1,
    phone: null,
    mapQuery: 'pesticide shop Bogura',
  },
];

/**
 * Nearby-help directory.
 *
 * The call-centre number is the real national service (Krishi Call Centre,
 * run by the Agriculture Information Service / DAE). The place entries are
 * national service types every farmer has near them — an upazila agriculture
 * office, a union SAAO, a plant clinic, input dealers. Their Directions
 * buttons run "near me" map searches, so results follow the user's own
 * location instead of any fixed district. `distanceKm` is null until real
 * per-user distances are computed.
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
  distanceKm: number | null;
  phone: string | null;
  mapQuery: string;
}

export const HELP_PLACES: HelpPlace[] = [
  {
    id: 'uao-bogura-sadar',
    kind: 'office',
    name: 'Upazila Agriculture Office',
    detail: 'Your upazila office of the Department of Agricultural Extension — free advice, disease confirmation, subsidy information.',
    distanceKm: null,
    phone: null,
    mapQuery: 'Upazila Agriculture Office near me',
  },
  {
    id: 'saao-template',
    kind: 'officer',
    name: 'Your Union SAAO',
    detail: 'The Sub-Assistant Agriculture Officer for your union visits farms in your area. Reach them through the Union Parishad office.',
    distanceKm: null,
    phone: null,
    mapQuery: 'Union Parishad office near me',
  },
  {
    id: 'clinic-template',
    kind: 'clinic',
    name: 'Plant Clinic Day',
    detail: 'Bring a diseased plant sample; extension staff diagnose on the spot. Held on market days at the upazila office.',
    distanceKm: null,
    phone: null,
    mapQuery: 'Upazila Agriculture Office near me',
  },
  {
    id: 'dealer-1',
    kind: 'dealer',
    name: 'Agri Input Dealer',
    detail: 'Seeds, fertiliser and crop-protection products. Ask for the product by its generic name, not only a brand.',
    distanceKm: null,
    phone: null,
    mapQuery: 'agricultural input shop near me',
  },
  {
    id: 'dealer-2',
    kind: 'dealer',
    name: 'Sprayer & Equipment Repair',
    detail: 'Sprayer parts, nozzles and pump repair. A leaking sprayer wastes chemical and money — fix it before the season.',
    distanceKm: null,
    phone: null,
    mapQuery: 'agricultural machinery repair near me',
  },
];

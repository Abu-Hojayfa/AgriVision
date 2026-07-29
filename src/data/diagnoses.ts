import { Diagnosis } from '../types';

/**
 * Six demo diagnoses. Mix of confidence bands, crops, and dates.
 * All data is fabricated for a Bangladesh pilot.
 */

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();

export const DIAGNOSES: Diagnosis[] = [
  {
    id: 'dx_01HQR7K2F9N3V8M',
    crop: 'Tomato',
    diseaseName: 'Early Blight',
    diseaseScientific: 'Alternaria solani',
    confidenceBand: 'high',
    confidenceScore: 0.94,
    severityPct: 38,
    riskLevel: 'medium',
    recommendations: [
      {
        category: 'treatment',
        priority: 1,
        text: 'Remove and destroy affected lower leaves. Do not compost.',
      },
      {
        category: 'treatment',
        priority: 2,
        text: 'Apply copper-based fungicide early morning, every 7–10 days.',
      },
      {
        category: 'monitoring',
        priority: 3,
        text: 'Inspect adjacent plants within 2 m for concentric ring spots.',
      },
    ],
    capturedAt: new Date(NOW - 0.3 * DAY).toISOString(),
    location: 'Bogura Sadar, BD',
    imageHint: 'Lower leaf, dorsal surface. Three concentric lesions, oldest 1.2 cm.',
    weather: { tempC: 29, humidityPct: 82, rainfallMm: 4 },
    evidence: {
      visionSymptoms: ['concentric ring spots', 'chlorotic halo', 'lower leaf'],
      weatherFactors: ['humidity 82%', 'warm 29°C'],
      knowledgeMatches: ['Alternaria solani', 'Solanum lycopersicum'],
    },
  },
  {
    id: 'dx_01HQR7K2G4T8B1X',
    crop: 'Potato',
    diseaseName: 'Late Blight',
    diseaseScientific: 'Phytophthora infestans',
    confidenceBand: 'high',
    confidenceScore: 0.91,
    severityPct: 71,
    riskLevel: 'severe',
    recommendations: [
      {
        category: 'treatment',
        priority: 1,
        text: 'Apply mancozeb immediately. Do not wait for confirmation from a second sample.',
      },
      {
        category: 'treatment',
        priority: 2,
        text: 'Remove and burn all visibly affected plants within a 3 m radius.',
      },
      {
        category: 'monitoring',
        priority: 3,
        text: 'Inspect the field daily for 7 days. Late blight spreads fastest at night.',
      },
    ],
    capturedAt: new Date(NOW - 1.5 * DAY).toISOString(),
    location: 'Rangpur, BD',
    imageHint: 'Leaf margin, water-soaked lesion with white sporulation on the underside.',
    weather: { tempC: 22, humidityPct: 94, rainfallMm: 18 },
    evidence: {
      visionSymptoms: ['water-soaked lesion', 'white sporulation', 'leaf margin'],
      weatherFactors: ['humidity 94%', 'rain 18 mm', 'cool 22°C'],
      knowledgeMatches: ['Phytophthora infestans', 'Solanum tuberosum'],
    },
  },
  {
    id: 'dx_01HQR7K2H6P5D9Q',
    crop: 'Rice',
    diseaseName: 'Bacterial Leaf Blight',
    diseaseScientific: 'Xanthomonas oryzae',
    confidenceBand: 'moderate',
    confidenceScore: 0.78,
    severityPct: 22,
    riskLevel: 'medium',
    recommendations: [
      {
        category: 'treatment',
        priority: 1,
        text: 'Drain the field for 2–3 days to reduce standing water around the leaf base.',
      },
      {
        category: 'monitoring',
        priority: 2,
        text: 'Re-scan in 5 days. If lesions extend past the leaf tip, escalate to high-confidence protocol.',
      },
    ],
    capturedAt: new Date(NOW - 3 * DAY).toISOString(),
    location: 'Gazipur, BD',
    imageHint: 'Yellow lesion progressing from leaf tip downward.',
    weather: { tempC: 31, humidityPct: 76, rainfallMm: 2 },
    evidence: {
      visionSymptoms: ['yellow lesion from tip', 'wavy margins'],
      weatherFactors: ['warm 31°C', 'humidity 76%'],
      knowledgeMatches: ['Xanthomonas oryzae', 'Oryza sativa'],
    },
  },
  {
    id: 'dx_01HQR7K2J8M2E5R',
    crop: 'Chilli',
    diseaseName: 'Cercospora Leaf Spot',
    diseaseScientific: 'Cercospora capsici',
    confidenceBand: 'low',
    confidenceScore: 0.62,
    severityPct: 12,
    riskLevel: 'low',
    recommendations: [
      {
        category: 'consultation',
        priority: 1,
        text: 'Confidence is low. Take a second photo with the affected area filling at least 60% of the frame.',
      },
      {
        category: 'monitoring',
        priority: 2,
        text: 'Mark this plant. Re-check in 3 days for new lesions.',
      },
    ],
    capturedAt: new Date(NOW - 5 * DAY).toISOString(),
    location: 'Jessore, BD',
    imageHint: 'Small circular spots on upper leaf, somewhat fuzzy image.',
    weather: { tempC: 30, humidityPct: 71, rainfallMm: 1 },
    evidence: {
      visionSymptoms: ['small circular spots'],
      weatherFactors: ['humidity 71%'],
      knowledgeMatches: ['Cercospora capsici'],
    },
  },
  {
    id: 'dx_01HQR7K2K1L7F8V',
    crop: 'Wheat',
    diseaseName: 'Yellow Rust',
    diseaseScientific: 'Puccinia striiformis',
    confidenceBand: 'high',
    confidenceScore: 0.88,
    severityPct: 45,
    riskLevel: 'high',
    recommendations: [
      {
        category: 'treatment',
        priority: 1,
        text: 'Apply propiconazole at first sign. Rust spreads by wind in cool moist conditions.',
      },
      {
        category: 'prevention',
        priority: 2,
        text: 'Inspect neighbouring plots within 1 km. Wheat rust moves quickly across fields.',
      },
    ],
    capturedAt: new Date(NOW - 7 * DAY).toISOString(),
    location: 'Dinajpur, BD',
    imageHint: 'Yellow-orange pustules arranged in stripes along the leaf.',
    weather: { tempC: 17, humidityPct: 88, rainfallMm: 7 },
    evidence: {
      visionSymptoms: ['striped yellow pustules', 'parallel to veins'],
      weatherFactors: ['cool 17°C', 'humidity 88%'],
      knowledgeMatches: ['Puccinia striiformis', 'Triticum aestivum'],
    },
  },
  {
    id: 'dx_01HQR7K2L3N9G2W',
    crop: 'Maize',
    diseaseName: 'Healthy',
    diseaseScientific: null,
    confidenceBand: 'high',
    confidenceScore: 0.96,
    severityPct: 0,
    riskLevel: 'low',
    recommendations: [
      {
        category: 'monitoring',
        priority: 1,
        text: 'Continue weekly inspection. No treatment needed.',
      },
    ],
    capturedAt: new Date(NOW - 9 * DAY).toISOString(),
    location: 'Rajshahi, BD',
    imageHint: 'Undamaged leaf, mid-canopy, even green color.',
    weather: { tempC: 28, humidityPct: 65, rainfallMm: 0 },
    evidence: {
      visionSymptoms: ['healthy green tissue', 'no lesions'],
      weatherFactors: ['humidity 65%'],
      knowledgeMatches: ['Zea mays'],
    },
  },
];

export function getDiagnosis(id: string): Diagnosis | undefined {
  return DIAGNOSES.find((d) => d.id === id);
}

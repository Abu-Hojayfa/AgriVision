/**
 * Domain types — mirror the EBDE Structured Decision (Section 12 §4)
 * but trimmed for the demo. Anything not in the docs is omitted.
 */

export type ConfidenceBand = 'high' | 'moderate' | 'low' | 'insufficient';

export type RiskLevel = 'low' | 'medium' | 'high' | 'severe';

export interface Recommendation {
  category: 'prevention' | 'treatment' | 'monitoring' | 'consultation';
  priority: 1 | 2 | 3 | 4 | 5;
  text: string;
}

export interface Diagnosis {
  id: string;
  crop: string;
  diseaseName: string;
  diseaseScientific: string | null;
  confidenceBand: ConfidenceBand;
  confidenceScore: number;       // 0–1
  severityPct: number;            // 0–100
  riskLevel: RiskLevel;
  recommendations: Recommendation[];
  capturedAt: string;             // ISO
  location: string;
  imageHint: string;              // abstract description, no real photo
  weather: {
    tempC: number;
    humidityPct: number;
    rainfallMm: number;
  };
  evidence: {
    visionSymptoms: string[];
    weatherFactors: string[];
    knowledgeMatches: string[];
  };
}

export interface PipelineStage {
  key: string;
  label: string;
  durationMs: number;
}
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
  /**
   * 0–100, or null when severity was not measured. The classifier only
   * names the disease — it does not measure lesion coverage — so live
   * on-device diagnoses carry null here rather than an invented number.
   * Demo diagnoses carry editorial values.
   */
  severityPct: number | null;
  riskLevel: RiskLevel;
  recommendations: Recommendation[];
  capturedAt: string;             // ISO
  location: string;
  imageHint: string;              // abstract description of the scan source
  imageUri?: string;              // the farmer's own scan photo, persisted on-device
  /** Weather at scan time, or null when none was attached (on-device scans). */
  weather: {
    tempC: number;
    humidityPct: number;
    rainfallMm: number;
  } | null;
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
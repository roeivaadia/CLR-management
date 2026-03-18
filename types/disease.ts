export type DiseaseRiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface Disease {
  id: string;
  name: string;
  description: string;
  symptoms: string[];
  preventionMeasures: string[];
}

export interface DiseasePrediction {
  diseaseId: string;
  riskLevel: DiseaseRiskLevel;
  confidence: number;
  predictedDate: string;
  recommendations: string[];
}

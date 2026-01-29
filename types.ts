export interface AnalysisResult {
  isVibeCoded: boolean;
  confidenceScore: number;
  verdictTitle: string;
  analysisPoints: string[];
  humorousTake: string;
}

export enum AnalyzeMode {
  CODE = 'CODE',
  URL = 'URL'
}

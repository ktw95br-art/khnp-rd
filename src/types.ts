export interface DoseRateRecord {
  id?: string;
  area: string;
  power: string;
  system: string;
  roomNum: string;
  description: string;
}

export interface WorkHistoryRecord {
  id?: string;
  location: string;
  workName: string;
  actualDoseRate: string;
  date: string;
  safetyMeasures: string;
  systemNumber?: string;
  workTime?: string;
}

export interface PredictionResult {
  predictedDoseRate: string;
  evidence: string;
  similarRecords: {
    date: string;
    condition: string;
    value: string;
    source: string;
  }[];
  reason: string;
}

export interface SearchResult {
  hasHistory: boolean;
  history: {
    date: string;
    workName: string;
    location: string;
    actualDoseRate: string;
    safetyMeasures: string;
    evidence: string;
    systemNumber?: string;
  }[];
  message: string;
}

export interface DailyDoseRecord {
  id: string;
  building: string;
  room: string;
  date: string;
  peakDoseRate: number; // mSv/h
  spatialDoseRate: number; // mSv/h
  measuredBy: string;
}

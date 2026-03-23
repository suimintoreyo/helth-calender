export interface RecordData {
  id: string;
  date: string;
  weight: number;
  bodyFat: number | null;
  bmi: number | null;
  memo: string | null;
}

export interface GoalData {
  id: string;
  targetWeight: number;
}

export interface ProfileData {
  name: string | null;
  email: string;
  height: number | null;
}

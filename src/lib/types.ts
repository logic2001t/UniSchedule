export type RoomType = "class" | "lab";

export interface Material {
  id: string;
  name: string;
  teacher: string;
  hoursPerWeek: number; // how many lecture slots per week
  roomType: RoomType; // "class" or "lab"
}

export interface StageData {
  id: number;
  name: string;
  materials: Material[];
}

export interface ScheduleSlot {
  materialId: string | null;
  materialName: string;
  teacher: string;
  isBreak?: boolean;
  isLab?: boolean; // lab lectures are split into Group A & B
}

export interface StageSchedule {
  stageId: number;
  stageName: string;
  // grid[dayIndex][slotIndex]
  grid: (ScheduleSlot | null)[][];
}

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
export const TIME_SLOTS = [
  "8:30",
  "9:30",
  "10:30",
  "11:30",
  "12:30",
  "1:30",
];

export const MAX_LABS = 4;
export const MAX_CLASSES = 3;

export const DEFAULT_STAGES: StageData[] = [
  { id: 1, name: "Stage 1", materials: [] },
  { id: 2, name: "Stage 2", materials: [] },
  { id: 3, name: "Stage 3", materials: [] },
  { id: 4, name: "Stage 4", materials: [] },
];

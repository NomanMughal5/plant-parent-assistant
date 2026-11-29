// Pure care-rule module (no React). Watering is always framed as a soil check.
export type PlantCareInput = {
  waterDays: number; // species baseline between soil checks
  environment: "indoor" | "outdoor" | string;
  potSize?: string | null; // "small" | "medium" | "large"
  drainage?: boolean | null;
  month: number; // 0-11
  hemisphere?: "north" | "south";
};

export type SuggestedTask = { type: string; title: string; inDays: number; recurrenceDays: number };
export const recordsWatering = (type:string) => type === 'watering';
export const displayTemperature = (c:number,unit:string) => `${Math.round(unit === 'F' ? c*9/5+32 : c)}°${unit === 'F' ? 'F' : 'C'}`;
export const displayHeight = (cm:number,unit:string) => unit === 'in' ? `${(cm/2.54).toFixed(1)} in` : `${cm} cm`;

export function soilCheckInterval(i: PlantCareInput): number {
  let d = i.waterDays;
  if (i.potSize === "small") d -= 1;
  if (i.potSize === "large") d += 2;
  if (i.environment === "outdoor") d -= 1;
  if (i.drainage === false) d += 2;
  const north = (i.hemisphere ?? "north") === "north";
  const winter = north ? [11, 0, 1].includes(i.month) : [5, 6, 7].includes(i.month);
  const summer = north ? [5, 6, 7].includes(i.month) : [11, 0, 1].includes(i.month);
  if (winter) d = Math.round(d * 1.5);
  if (summer) d = Math.round(d * 0.8);
  return Math.max(1, d);
}

export function suggestSchedule(i: PlantCareInput & { fertilizeDays?: number }): SuggestedTask[] {
  const soil = soilCheckInterval(i);
  return [
    { type: "soil_check", title: "Check soil moisture before watering", inDays: Math.min(soil, 3), recurrenceDays: soil },
    { type: "fertilizing", title: "Fertilize", inDays: 14, recurrenceDays: i.fertilizeDays ?? 30 },
    { type: "rotate", title: "Rotate for even light", inDays: 7, recurrenceDays: 14 },
    { type: "pest_inspection", title: "Inspect leaves for pests", inDays: 10, recurrenceDays: 21 },
    { type: "growth", title: "Record growth measurement", inDays: 30, recurrenceDays: 30 },
  ];
}

export function nextDue(dueISO: string, recurrenceDays: number): string {
  const d = new Date(dueISO + "T00:00:00Z");
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const base = d < today ? today : d;
  base.setUTCDate(base.getUTCDate() + recurrenceDays);
  return base.toISOString().slice(0, 10);
}

export function taskStatus(dueISO: string, completed: boolean, todayISO = new Date().toISOString().slice(0, 10)) {
  if (completed) return "done" as const;
  if (dueISO < todayISO) return "overdue" as const;
  if (dueISO === todayISO) return "today" as const;
  return "upcoming" as const;
}

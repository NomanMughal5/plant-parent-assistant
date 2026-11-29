import { describe, it, expect } from "vitest";
import { soilCheckInterval, taskStatus, suggestSchedule, recordsWatering, displayTemperature, displayHeight } from "./care";

describe("care rules", () => {
  it('soil checks never record watering',()=>{expect(recordsWatering('soil_check')).toBe(false);expect(recordsWatering('watering')).toBe(true);});
  it('respects Fahrenheit preferences',()=>{expect(displayTemperature(20,'F')).toBe('68°F');});
  it('respects inch preferences',()=>{expect(displayHeight(25.4,'in')).toBe('10.0 in');});
  it("winter stretches soil checks by 1.5x", () => {
    expect(soilCheckInterval({ waterDays: 8, environment: "indoor", month: 0 })).toBe(12);
  });
  it("small outdoor pots get checked sooner", () => {
    expect(soilCheckInterval({ waterDays: 8, environment: "outdoor", potSize: "small", month: 3 })).toBe(6);
  });
  it("watering is suggested as a soil check, not a fixed watering", () => {
    const first = suggestSchedule({ waterDays: 7, environment: "indoor", month: 3 })[0];
    expect(first?.type).toBe("soil_check");
  });
  it("past-due unfinished tasks are overdue", () => {
    expect(taskStatus("2026-01-01", false, "2026-01-05")).toBe("overdue");
    expect(taskStatus("2026-01-05", false, "2026-01-05")).toBe("today");
  });
});

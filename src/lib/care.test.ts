import { describe, it, expect } from "vitest";
import { soilCheckInterval, taskStatus, suggestSchedule } from "./care";

describe("care rules", () => {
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

import { describe, expect, it } from "vitest";
import { examDisplayName, paperTitle } from "@/lib/paperTitle";

describe("examDisplayName", () => {
  it("names the two JEE exams", () => {
    expect(examDisplayName("JEE_MAIN")).toBe("JEE Main");
    expect(examDisplayName("JEE_ADVANCED")).toBe("JEE Advanced");
  });

  it("turns underscores into spaces for anything else", () => {
    expect(examDisplayName("Mock")).toBe("Mock");
    expect(examDisplayName("SOME_OTHER_EXAM")).toBe("SOME OTHER EXAM");
  });
});

describe("paperTitle", () => {
  it("includes the day between the year and the month", () => {
    expect(paperTitle("JEE Main", { year: 2026, date: "23", month: "January", shift: "Evening" })).toBe(
      "JEE Main 2026 23 January (Evening)",
    );
  });

  it("writes JEE Advanced shifts without underscores", () => {
    expect(paperTitle("JEE Advanced", { year: 2025, date: "18", month: "May", shift: "Paper_1" })).toBe(
      "JEE Advanced 2025 18 May (Paper 1)",
    );
  });

  it("leaves out missing parts", () => {
    expect(paperTitle("JEE Main", { year: 2025, month: "Jan", shift: "Shift 1" })).toBe("JEE Main 2025 Jan (Shift 1)");
    expect(paperTitle("JEE Main", { year: 2025, date: "24", month: "Jan" })).toBe("JEE Main 2025 24 Jan");
  });

  it("is null when there is no year, date or month", () => {
    expect(paperTitle("JEE Main", null)).toBeNull();
    expect(paperTitle("JEE Main", undefined)).toBeNull();
    expect(paperTitle("JEE Main", { shift: "Morning" })).toBeNull();
  });
});

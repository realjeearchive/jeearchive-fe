import { describe, expect, it } from "vitest";
import { normalizeQuestionType, practiceSection, typeLabel, buildOptions, firstImage, allImages } from "../normalize";

describe("normalizeQuestionType", () => {
  it.each([
    ["SingleCorrect", "single", false],
    ["MultiCorrect", "multi", false],
    ["Integer", "numerical", false],
    ["ComprehensionSingleCorrect", "single", true],
    ["ComprehensionMultiCorrect", "multi", true],
    ["ComprehensionInteger", "numerical", true],
  ] as const)("maps %s to kind=%s isComprehension=%s", (raw, kind, isComprehension) => {
    expect(normalizeQuestionType(raw)).toEqual({ kind, isComprehension });
  });
});

describe("practiceSection", () => {
  it("returns the section string the practice UI expects for every backend type", () => {
    expect(practiceSection("SingleCorrect")).toBe("Single Correct");
    expect(practiceSection("MultiCorrect")).toBe("Multiple Correct");
    expect(practiceSection("Integer")).toBe("Numerical");
    expect(practiceSection("ComprehensionSingleCorrect")).toBe("Single Correct");
    expect(practiceSection("ComprehensionMultiCorrect")).toBe("Multiple Correct");
    expect(practiceSection("ComprehensionInteger")).toBe("Numerical");
  });
});

describe("typeLabel", () => {
  it("uses the site's original card wording", () => {
    expect(typeLabel("SingleCorrect")).toBe("Single Choice");
    expect(typeLabel("ComprehensionMultiCorrect")).toBe("Multiple Correct");
    expect(typeLabel("Integer")).toBe("Numerical");
  });
});

describe("buildOptions", () => {
  it("builds 4 options, including one that is image-only", () => {
    const options = buildOptions({
      optionAtext: "A text",
      optionBtext: "B text",
      optionCimage: ["https://cdn/img-c.png"],
      optionDtext: "D text",
    });

    expect(options).toHaveLength(4);
    const optionC = options.find((o) => o.id === "C");
    expect(optionC).toEqual({ id: "C", text: "", imageUrl: "https://cdn/img-c.png" });
  });

  it("omits an option with neither text nor image", () => {
    const options = buildOptions({ optionAtext: "A text" });
    expect(options.map((o) => o.id)).toEqual(["A"]);
  });

  it("returns an empty array when there are no options", () => {
    expect(buildOptions(null)).toEqual([]);
    expect(buildOptions(undefined)).toEqual([]);
  });
});

describe("firstImage / allImages", () => {
  it("firstImage picks the first non-empty string from an array or a bare string", () => {
    expect(firstImage(["", "a.png", "b.png"])).toBe("a.png");
    expect(firstImage("a.png")).toBe("a.png");
    expect(firstImage(undefined)).toBeNull();
    expect(firstImage([])).toBeNull();
  });

  it("allImages returns every non-empty string", () => {
    expect(allImages(["a.png", "", "b.png"])).toEqual(["a.png", "b.png"]);
    expect(allImages("a.png")).toEqual(["a.png"]);
    expect(allImages(undefined)).toEqual([]);
  });
});

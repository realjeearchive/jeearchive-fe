import { describe, expect, it } from "vitest";
import { safeRedirect } from "../safeRedirect";

describe("safeRedirect", () => {
  it("falls back when there is no target", () => {
    expect(safeRedirect(null)).toBe("/dashboard");
  });

  it("keeps a plain in-app path", () => {
    expect(safeRedirect("/analytics")).toBe("/analytics");
  });

  it("rejects an absolute external URL", () => {
    expect(safeRedirect("https://evil.com")).toBe("/dashboard");
  });

  it("rejects a protocol-relative URL", () => {
    expect(safeRedirect("//evil.com")).toBe("/dashboard");
  });

  it("rejects a backslash-based URL", () => {
    expect(safeRedirect("/\\evil.com")).toBe("/dashboard");
  });

  it("rejects a URL-encoded protocol-relative URL", () => {
    expect(safeRedirect("%2F%2Fevil.com")).toBe("/dashboard");
  });

  it("keeps a path with a query string", () => {
    expect(safeRedirect("/a?b=c")).toBe("/a?b=c");
  });

  it("uses a custom fallback when given one", () => {
    expect(safeRedirect("https://evil.com", "/onboarding")).toBe("/onboarding");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/helpSupport/api", () => ({ sendEmailToSupport: vi.fn() }));
import { sendEmailToSupport } from "@/features/helpSupport/api";
import { ApiError } from "@/lib/api/client";
import { RATE_LIMITED_MESSAGE, useHelpSupportStore } from "../useHelpSupportStore";

beforeEach(() => {
  useHelpSupportStore.getState().reset();
  vi.mocked(sendEmailToSupport).mockReset();
});

describe("help & support store", () => {
  it("a sent report", async () => {
    vi.mocked(sendEmailToSupport).mockResolvedValue({ success: true, message: "ok", data: "" });
    expect(await useHelpSupportStore.getState().submitBugReport(" The timer froze ", "TechnicalGlitch")).toBe(true);
    expect(sendEmailToSupport).toHaveBeenCalledWith({ content: "The timer froze", type: "TechnicalGlitch" });
  });

  it("too many reports: says to wait, not to try again now", async () => {
    vi.mocked(sendEmailToSupport).mockRejectedValue(new ApiError("Too many requests. Please wait.", 429));
    expect(await useHelpSupportStore.getState().submitBugReport("again", "Review")).toBe(false);
    expect(useHelpSupportStore.getState().error).toBe(RATE_LIMITED_MESSAGE);
  });
});

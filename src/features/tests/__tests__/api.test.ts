import { describe, it, expect, vi, beforeEach } from "vitest";

const get = vi.fn().mockResolvedValue({ data: "ok" });
const post = vi.fn().mockResolvedValue({ data: "ok" });

vi.mock("@/lib/api/client", () => ({
  api: { get: (...args: unknown[]) => get(...args), post: (...args: unknown[]) => post(...args) },
}));

import {
  fetchPapersByYear,
  fetchPaperAttemptsDetails,
  fetchLastTestStatus,
  createTestSession,
  fetchTestSession,
  updateTestSession,
  submitTestSession,
} from "../api";

beforeEach(() => {
  get.mockClear();
  post.mockClear();
});

describe("tests feature API wrappers", () => {
  it("fetchPapersByYear defaults examName to JEE_MAIN", async () => {
    await fetchPapersByYear({ year: "2025", accessToken: "t" });
    expect(get).toHaveBeenCalledWith("/paper/get?year=2025&examName=JEE_MAIN");
  });

  it("fetchPapersByYear passes an explicit examName through", async () => {
    await fetchPapersByYear({ year: "2025", accessToken: "t", examName: "JEE_ADVANCED" });
    expect(get).toHaveBeenCalledWith("/paper/get?year=2025&examName=JEE_ADVANCED");
  });

  it("fetchPaperAttemptsDetails builds the bulk-attempts URL", async () => {
    await fetchPaperAttemptsDetails("JEE_MAIN", "2025");
    expect(get).toHaveBeenCalledWith("/testStatus/paperAttemptsDetails?examName=JEE_MAIN&year=2025");
  });

  it("fetchLastTestStatus builds the last-status URL", async () => {
    await fetchLastTestStatus("paper-1");
    expect(get).toHaveBeenCalledWith("/testStatus/lastTestDetails?paperId=paper-1");
  });

  it("createTestSession posts the paperId", async () => {
    await createTestSession("paper-1");
    expect(post).toHaveBeenCalledWith("/testStatus/create", { paperId: "paper-1" });
  });

  it("fetchTestSession builds the session URL", async () => {
    await fetchTestSession("status-1");
    expect(get).toHaveBeenCalledWith("/testStatus/getPaper?testStatusId=status-1");
  });

  it("updateTestSession posts with keepalive", async () => {
    const payload = { testId: "t1" } as never;
    await updateTestSession(payload);
    expect(post).toHaveBeenCalledWith("/testStatus/update", payload, { keepalive: true });
  });

  it("submitTestSession posts the final payload", async () => {
    const payload = { testId: "t1" } as never;
    await submitTestSession(payload);
    expect(post).toHaveBeenCalledWith("/testStatus/submitTest", payload);
  });
});

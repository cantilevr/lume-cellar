import { afterEach, describe, expect, it, vi } from "vitest";
import Fail from "@/app/fail/page";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("/fail", () => {
  it("is not found unless the tests turn it on", async () => {
    vi.stubEnv("LUME_TEST_FAILURES", undefined);

    await expect(Fail({ searchParams: Promise.resolve({}) })).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
  });
});

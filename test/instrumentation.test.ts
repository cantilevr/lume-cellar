import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";
import { onRequestError } from "@/instrumentation";

let stdout: MockInstance<typeof console.log>;

beforeEach(() => {
  stdout = vi.spyOn(console, "log").mockImplementation(() => undefined);
});

afterEach(() => {
  stdout.mockRestore();
});

describe("onRequestError", () => {
  it("logs the failure as an error line, with the request's id", async () => {
    await onRequestError(
      new Error("The API didn't answer"),
      {
        path: "/quinta-x?grape=Baga",
        method: "GET",
        headers: { "x-request-id": "8f1c2a-LIS", cookie: "lume_lang=en" },
      },
      {
        routerKind: "App Router",
        routePath: "/[address]",
        routeType: "render",
        renderSource: "react-server-components",
        revalidateReason: undefined,
      },
    );

    expect(stdout.mock.calls.map(([line]) => JSON.parse(String(line)))).toEqual([
      {
        time: expect.stringMatching(/^\d{4}-\d\d-\d\dT/),
        level: "error",
        id: "8f1c2a-LIS",
        method: "GET",
        path: "/quinta-x",
        error: "The API didn't answer",
      },
    ]);
  });
});

describe("register", () => {
  it("says, in an error line, that a DSN that isn't one leaves Sentry off", async () => {
    vi.stubEnv("SENTRY_DSN", "not an address");
    vi.resetModules();
    const { register } = await import("@/instrumentation");

    register();

    expect(stdout.mock.calls.map(([line]) => JSON.parse(String(line)))).toEqual([
      expect.objectContaining({
        level: "error",
        error: "SENTRY_DSN isn't a DSN, so Sentry is off",
      }),
    ]);
    vi.unstubAllEnvs();
  });
});

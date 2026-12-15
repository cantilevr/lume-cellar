import { describe, expect, it } from "vitest";
import { GET } from "@/app/%5Fhealth/route";

describe("/_health", () => {
  it("answers 200 with no body", async () => {
    const response = GET();

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("");
  });
});

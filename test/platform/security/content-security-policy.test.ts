import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, newNonce } from "@/platform/security/content-security-policy";

describe("contentSecurityPolicy", () => {
  it("allows only the page's own origin, and scripts and styles with the nonce", () => {
    expect(contentSecurityPolicy("abc", { development: false })).toBe(
      [
        "default-src 'self'",
        "script-src 'self' 'nonce-abc' 'strict-dynamic'",
        "style-src 'self' 'nonce-abc'",
        "style-src-attr 'unsafe-inline'",
        "img-src 'self'",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'none'",
        "form-action 'self'",
      ].join("; "),
    );
  });

  it("allows eval only in development", () => {
    expect(contentSecurityPolicy("abc", { development: true })).toContain(
      "script-src 'self' 'nonce-abc' 'strict-dynamic' 'unsafe-eval';",
    );
  });
});

describe("newNonce", () => {
  it("is 16 random bytes, new each time", () => {
    const nonce = newNonce();

    expect(Buffer.from(nonce, "base64")).toHaveLength(16);
    expect(newNonce()).not.toBe(nonce);
  });
});

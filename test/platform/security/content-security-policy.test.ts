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

  it("allows eval, and inline styles without the nonce, only in development", () => {
    const policy = contentSecurityPolicy("abc", { development: true });

    expect(policy).toContain("script-src 'self' 'nonce-abc' 'strict-dynamic' 'unsafe-eval';");
    expect(policy).toContain("style-src 'self' 'unsafe-inline';");
  });

  it("lets the browser reach Sentry's ingest, once Sentry starts", () => {
    const policy = contentSecurityPolicy("abc", {
      development: false,
      sentryOrigin: "https://o1.ingest.de.sentry.io",
    });

    expect(policy).toContain("connect-src 'self' https://o1.ingest.de.sentry.io;");
  });
});

describe("newNonce", () => {
  it("is 16 random bytes, new each time", () => {
    const nonce = newNonce();

    expect(Buffer.from(nonce, "base64")).toHaveLength(16);
    expect(newNonce()).not.toBe(nonce);
  });
});

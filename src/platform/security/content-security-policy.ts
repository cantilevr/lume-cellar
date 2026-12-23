function newNonce() {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64");
}

type Options = {
  development: boolean;
  sentryOrigin?: string | undefined;
};

function contentSecurityPolicy(nonce: string, { development, sentryOrigin }: Options) {
  const scripts = ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'"];
  if (development) scripts.push("'unsafe-eval'");
  const styles = development ? "'unsafe-inline'" : `'nonce-${nonce}'`;
  const connections = sentryOrigin ? `'self' ${sentryOrigin}` : "'self'";

  return [
    "default-src 'self'",
    `script-src ${scripts.join(" ")}`,
    `style-src 'self' ${styles}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self'",
    `connect-src ${connections}`,
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");
}

export { contentSecurityPolicy, newNonce };

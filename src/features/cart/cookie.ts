const COOKIE_NAME = "lume_cart";

const THIRTY_DAYS = 30 * 24 * 60 * 60;

function cookieOptions(address: string) {
  return {
    // Each seller's cart is its own, read only by its pages.
    path: `/${address}`,
    maxAge: THIRTY_DAYS,
    httpOnly: true,
    secure: true,
    sameSite: "lax",
  } as const;
}

export { COOKIE_NAME, cookieOptions };

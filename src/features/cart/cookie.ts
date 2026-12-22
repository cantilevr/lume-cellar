const cookieName = "lume_cart";

const thirtyDays = 30 * 24 * 60 * 60;

/** Each seller's cart is its own, read only by its pages, for 30 days from its last change. */
function cookieOptions(address: string) {
  return {
    path: `/${address}`,
    maxAge: thirtyDays,
    httpOnly: true,
    secure: true,
    sameSite: "lax",
  } as const;
}

export { cookieName, cookieOptions };

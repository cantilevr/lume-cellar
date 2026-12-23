"use server";

import { cookies } from "next/headers";
import { isAddress } from "./arguments";
import { COOKIE_NAME, cookieOptions } from "./cookie";

async function emptyCart(address: string): Promise<void> {
  if (!isAddress(address)) return;

  const { path, httpOnly, secure, sameSite } = cookieOptions(address);
  (await cookies()).delete({ name: COOKIE_NAME, path, httpOnly, secure, sameSite });
}

export { emptyCart };

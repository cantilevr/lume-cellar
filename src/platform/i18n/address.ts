import { schemas } from "@cantilevr/lume-api-client";

/** The header the proxy passes a seller's address in, so `app/i18n.ts` can find their language. */
const addressHeader = "x-lume-address";

/**
 * The address a path would be a seller's at: its first segment, when it's shaped as the API's
 * addresses are. None for `/`, `/_fail` or `/favicon.ico`, which then cost no call to the API.
 */
function addressOf(pathname: string) {
  const segment = pathname.split("/")[1] ?? "";
  return schemas.claimAddressBodyAddressRegExp.test(segment) ? segment : undefined;
}

export { addressHeader, addressOf };

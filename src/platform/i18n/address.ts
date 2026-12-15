/** The header the proxy passes a seller's address in, so the root layout can find their language. */
const addressHeader = "x-lume-address";

/** The address a path would be a seller's at, its first segment; none for `/`. */
function addressOf(pathname: string) {
  return pathname.split("/")[1] || undefined;
}

export { addressHeader, addressOf };

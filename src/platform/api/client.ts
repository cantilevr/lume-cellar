import { configure } from "@cantilevr/lume-api-client";

configure({ baseUrl: process.env.LUME_API_URL });

/** Every call's options: never cached, so what a seller changes in Console shows on the next load. */
const uncached: RequestInit = { cache: "no-store" };

export { uncached };

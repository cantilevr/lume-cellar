import { configure } from "@cantilevr/lume-api-client";

// The timeout counts a call's retries. It's the client's default too, set here so a change to that
// default can't change it.
const apiSettings = { baseUrl: process.env.LUME_API_URL, callTimeoutMs: 10_000 };

configure(apiSettings);

const uncached: RequestInit = { cache: "no-store" };

export { apiSettings, uncached };

import { configure } from "@cantilevr/lume-api-client";
import { http, HttpResponse, type JsonBodyType } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";
import { apiSettings } from "@/platform/api/client";

const apiUrl = "http://api.lume.test";

const api = setupServer();

/** Answers as the API, in this file's tests; a call no test answers fails the test. */
function useApi() {
  const unanswered: string[] = [];
  beforeAll(() => {
    configure({ ...apiSettings, baseUrl: apiUrl, retries: 0 });
    api.listen({ onUnhandledFrame: "error" });
    api.events.on("request:unhandled", ({ request }) => {
      unanswered.push(`${request.method} ${new URL(request.url).pathname}`);
    });
  });
  afterEach(() => {
    api.resetHandlers();
    const calls = unanswered.splice(0);
    if (calls.length > 0) throw new Error(`No answer for ${calls.join(", ")}`);
  });
  afterAll(() => api.close());
}

function answer(path: string, body: JsonBodyType) {
  return http.get(`${apiUrl}${path}`, () => HttpResponse.json(body));
}

/** Refuses as the API does, with each field's refusal where given: `{ field: "after", code }`. */
function refuse(
  path: string,
  status: number,
  code: string,
  errors: { field: string; code: string }[] = [],
) {
  return http.get(`${apiUrl}${path}`, () =>
    HttpResponse.json(
      { type: "about:blank", status, code, errors },
      { status, headers: { "Content-Type": "application/problem+json" } },
    ),
  );
}

export { answer, api, apiUrl, refuse, useApi };

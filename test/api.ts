import { configure } from "@cantilevr/lume-api-client";
import { http, HttpResponse, type JsonBodyType } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";
import { apiSettings } from "@/platform/api/client";

const API_URL = "http://api.lume.test";

const api = setupServer();

function useApi() {
  const unanswered: string[] = [];

  beforeAll(() => {
    configure({ ...apiSettings, baseUrl: API_URL, retries: 0 });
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
  return http.get(`${API_URL}${path}`, () => HttpResponse.json(body));
}

function refuse(
  path: string,
  status: number,
  code: string,
  errors: { field: string; code: string }[] = [],
) {
  return http.get(`${API_URL}${path}`, () =>
    HttpResponse.json(
      { type: "about:blank", status, code, errors },
      { status, headers: { "Content-Type": "application/problem+json" } },
    ),
  );
}

export { answer, api, API_URL, refuse, useApi };

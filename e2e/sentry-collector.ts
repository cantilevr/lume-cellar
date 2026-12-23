// Stands in for Sentry's ingest in the end-to-end tests: keeps every item sent to it, and answers
// them on GET /items, and the events alone on GET /events.
import { createServer } from "node:http";
import { gunzipSync } from "node:zlib";

const port = Number(process.env.PORT);
const items: { type: string; payload: unknown }[] = [];

const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET, POST, OPTIONS",
};

function answer(path: string | undefined) {
  if (path === "/items") return items;
  return items.filter((item) => item.type === "event").map((item) => item.payload);
}

createServer((request, response) => {
  const chunks: Buffer[] = [];
  request.on("data", (chunk: Buffer) => chunks.push(chunk));
  request.on("end", () => {
    if (request.method === "POST") {
      const body = Buffer.concat(chunks);
      const text = (
        request.headers["content-encoding"] === "gzip" ? gunzipSync(body) : body
      ).toString();

      const lines = text.split("\n");
      for (let i = 1; i + 1 < lines.length; i += 2) {
        const { type = "" } = JSON.parse(lines[i] ?? "{}") as { type?: string };
        items.push({ type, payload: JSON.parse(lines[i + 1] ?? "{}") });
      }
    }

    response.writeHead(200, { "content-type": "application/json", ...cors });
    response.end(request.method === "GET" ? JSON.stringify(answer(request.url)) : "{}");
  });
}).listen(port);

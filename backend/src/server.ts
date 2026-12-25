import { createServer } from "node:http";
import { handler } from "./handlers/session.ts";

const port = Number(process.env.PORT ?? 4000);
const allowedOrigin = process.env.ALLOWED_ORIGIN ?? "http://localhost:3000";

createServer(async (request, response) => {
  const origin = request.headers.origin;
  if (origin === allowedOrigin) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
    response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Authorization");
  }

  if (request.url !== "/auth/session") {
    response.writeHead(404).end();
    return;
  }

  if (request.method === "OPTIONS") {
    response.writeHead(204).end();
    return;
  }

  if (request.method !== "GET") {
    response.writeHead(405, { Allow: "GET, OPTIONS" }).end();
    return;
  }

  const result = await handler({ headers: { authorization: request.headers.authorization } });
  const headers = Object.fromEntries(
    Object.entries(result.headers ?? {}).map(([name, value]) => [name, String(value)]),
  );
  response.writeHead(result.statusCode ?? 500, headers).end(result.body);
}).listen(port, "localhost", () => {
  console.log(`Local backend listening on http://localhost:${port}`);
});

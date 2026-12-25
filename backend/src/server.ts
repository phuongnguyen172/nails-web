import { createServer } from "node:http";
import { handler as sessionHandler } from "./handlers/session.ts";
import { handler as adminServicesHandler, maxCatalogBodyBytes } from "./handlers/admin-services.ts";

const port = Number(process.env.PORT ?? 4000);
const allowedOrigin = process.env.ALLOWED_ORIGIN ?? "http://localhost:3000";

createServer(async (request, response) => {
  const origin = request.headers.origin;
  if (origin === allowedOrigin) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
    response.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  }

  const path = request.url ?? "";
  const session = path === "/auth/session";
  const catalog = /^\/admin\/services(?:\/([^/?]+))?$/.exec(path);
  if (!session && !catalog) {
    response.writeHead(404).end();
    return;
  }

  if (request.method === "OPTIONS") {
    response.writeHead(204).end();
    return;
  }

  const method = request.method ?? "";
  const serviceId = catalog?.[1];
  const methods = session ? ["GET"] : serviceId ? ["PUT"] : ["GET", "POST"];
  if (!methods.includes(method)) {
    response.writeHead(405, { Allow: [...methods, "OPTIONS"].join(", ") }).end();
    return;
  }

  try {
    const headers = { authorization: request.headers.authorization };
    const chunks: Buffer[] = [];
    if (method === "POST" || method === "PUT") {
      let bytes = 0;
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        const buffer = Buffer.from(chunk);
        bytes += buffer.length;
        if (bytes > maxCatalogBodyBytes) {
          response.writeHead(413).end();
          request.resume();
          return;
        }
        chunks.push(buffer);
      }
    }

    const result = session
      ? await sessionHandler({ headers })
      : await adminServicesHandler({
          headers,
          pathParameters: serviceId ? { id: serviceId } : undefined,
          body: Buffer.concat(chunks).toString("utf8"),
          requestContext: { http: { method } },
        });
    const responseHeaders = Object.fromEntries(
      Object.entries(result.headers ?? {}).map(([name, value]) => [name, String(value)]),
    );
    response.writeHead(result.statusCode ?? 500, responseHeaders).end(result.body);
  } catch {
    if (!response.headersSent) response.writeHead(500).end();
  }
}).listen(port, "localhost", () => {
  console.log(`Local backend listening on http://localhost:${port}`);
});

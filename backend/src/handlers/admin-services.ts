import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { z } from "zod";
import { catalogRepository } from "../repositories/catalog.ts";
import {
  createAuthenticate,
  getAccessTokenVerifier,
  type Authenticate,
} from "../services/authentication.ts";
import { catalogInput, catalogUpdate, type CatalogRepository } from "../services/catalog.ts";
import { authenticationError, json } from "./http.ts";

type Request = Pick<APIGatewayProxyEventV2, "headers" | "pathParameters" | "body"> & {
  isBase64Encoded?: boolean;
  requestContext: { http: { method: string } };
};

export const maxCatalogBodyBytes = 8_192;

function parseBody(request: Request): unknown {
  try {
    const body = request.body ?? "";
    if (Buffer.byteLength(body) > maxCatalogBodyBytes * (request.isBase64Encoded ? 2 : 1))
      return null;
    const decoded = request.isBase64Encoded ? Buffer.from(body, "base64").toString("utf8") : body;
    return Buffer.byteLength(decoded) <= maxCatalogBodyBytes ? JSON.parse(decoded) : null;
  } catch {
    return null;
  }
}

export function createAdminServicesHandler(
  authenticate: Authenticate,
  repository: CatalogRepository,
) {
  return async (request: Request) => {
    const identity = await authenticate(request.headers);
    if ("status" in identity) return authenticationError(identity.status);

    const method = request.requestContext.http.method;
    if (identity.role === "customer" || (identity.role === "employee" && method !== "GET")) {
      return json(403, { error: "Forbidden" });
    }

    try {
      if (method === "GET" && !request.pathParameters?.id) {
        return json(200, { role: identity.role, services: await repository.list() });
      }
      if (method === "POST" && !request.pathParameters?.id) {
        const input = catalogInput.safeParse(parseBody(request));
        if (!input.success) return json(400, { error: "Invalid service details" });
        return json(201, { service: await repository.create(input.data) });
      }
      if (method === "PUT") {
        const id = z.uuid().safeParse(request.pathParameters?.id);
        const input = catalogUpdate.safeParse(parseBody(request));
        if (!input.success || !id.success) return json(400, { error: "Invalid service details" });
        const { version, ...fields } = input.data;
        const updated = await repository.update(id.data, version, fields);
        return updated
          ? json(200, { service: updated })
          : json(409, { error: "Service has changed. Reload and try again." });
      }
      return json(405, { error: "Method not allowed" });
    } catch {
      return json(503, { error: "Service catalog unavailable" });
    }
  };
}

export const handler = createAdminServicesHandler(
  createAuthenticate(getAccessTokenVerifier),
  catalogRepository,
);

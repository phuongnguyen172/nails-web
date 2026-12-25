import type { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { createAccessTokenVerifier, type AccessTokenVerifier } from "../services/authentication.ts";

type SessionRequest = Pick<APIGatewayProxyEventV2, "headers">;

function json(statusCode: number, body: object): APIGatewayProxyStructuredResultV2 {
  return {
    statusCode,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
    body: JSON.stringify(body),
  };
}

function unauthorized() {
  return {
    ...json(401, { error: "Unauthorized" }),
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      "www-authenticate": "Bearer",
    },
  };
}

export function createSessionHandler(getVerifier: () => AccessTokenVerifier) {
  return async (event: SessionRequest): Promise<APIGatewayProxyStructuredResultV2> => {
    const authorization = Object.entries(event.headers).find(
      ([name]) => name.toLowerCase() === "authorization",
    )?.[1];
    const token = authorization?.match(/^Bearer ([^\s,]+)$/i)?.[1];

    if (!token) return unauthorized();

    let verifier: AccessTokenVerifier;
    try {
      verifier = getVerifier();
    } catch {
      return json(503, { error: "Authentication unavailable" });
    }

    try {
      const { sub, exp } = await verifier.verify(token);
      if (typeof sub !== "string" || !sub || typeof exp !== "number") return unauthorized();
      return json(200, { subject: sub });
    } catch {
      return unauthorized();
    }
  };
}

let verifier: AccessTokenVerifier | undefined;

export const handler = createSessionHandler(() => {
  verifier ??= createAccessTokenVerifier(process.env);
  return verifier;
});

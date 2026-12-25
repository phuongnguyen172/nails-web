import { generateKeyPairSync, sign } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import { createAccessTokenVerifier } from "../services/authentication.ts";
import { createSessionHandler } from "./session.ts";

const poolId = "us-east-1_TestPool";
const issuer = `https://cognito-idp.us-east-1.amazonaws.com/${poolId}`;
const clientId = "testclient";
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const verifier = createAccessTokenVerifier({
  COGNITO_USER_POOL_ID: poolId,
  COGNITO_CLIENT_ID: clientId,
});
const handler = createSessionHandler(() => verifier);

function signedToken(overrides: Record<string, unknown> = {}) {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "RS256", kid: "test-key" })).toString(
    "base64url",
  );
  const payload = Buffer.from(
    JSON.stringify({
      iss: issuer,
      sub: "customer-123",
      exp: now + 300,
      iat: now,
      token_use: "access",
      client_id: clientId,
      scope: "openid",
      ...overrides,
    }),
  ).toString("base64url");
  const data = `${header}.${payload}`;
  return `${data}.${sign("RSA-SHA256", Buffer.from(data), privateKey).toString("base64url")}`;
}

beforeAll(() => {
  verifier.cacheJwks(
    {
      keys: [
        {
          ...publicKey.export({ format: "jwk" }),
          kty: "RSA",
          kid: "test-key",
          alg: "RS256",
          use: "sig",
        },
      ],
    },
    poolId,
  );
});

describe("GET /auth/session", () => {
  it("returns the subject from a verified access token and prevents caching", async () => {
    const result = await handler({ headers: { Authorization: `Bearer ${signedToken()}` } });
    expect(result.statusCode).toBe(200);
    expect(result.body).toBe(JSON.stringify({ subject: "customer-123", role: "customer" }));
    expect(result.headers?.["cache-control"]).toBe("no-store");
  });

  it.each([
    [["salon-employees"], "employee"],
    [["salon-employees", "salon-admins"], "admin"],
    [["another-group"], "customer"],
    ["salon-admins", "customer"],
  ])("maps verified Cognito groups %j to %s", async (groups, role) => {
    const result = await handler({
      headers: { authorization: `Bearer ${signedToken({ "cognito:groups": groups })}` },
    });
    expect(result.statusCode).toBe(200);
    expect(result.body).toBe(JSON.stringify({ subject: "customer-123", role }));
  });

  it.each([undefined, "Basic test", "Bearer", "Bearer malformed"])(
    "rejects invalid headers (%s)",
    async (authorization) => {
      const result = await handler({ headers: { authorization } });
      expect(result.statusCode).toBe(401);
      expect(result.body).toBe(JSON.stringify({ error: "Unauthorized" }));
    },
  );

  it.each([
    { token_use: "id", aud: clientId },
    { client_id: "another-client" },
    { iss: "https://wrong.example/" },
    { exp: 1 },
    { sub: "" },
  ])("rejects a signed token with invalid claims (%j)", async (claims) => {
    const result = await handler({ headers: { authorization: `Bearer ${signedToken(claims)}` } });
    expect(result.statusCode).toBe(401);
  });

  it("rejects a forged signature", async () => {
    const token = signedToken();
    const signatureStart = token.lastIndexOf(".") + 1;
    const forged = `${token.slice(0, signatureStart)}${token[signatureStart] === "A" ? "B" : "A"}${token.slice(signatureStart + 1)}`;
    expect((await handler({ headers: { authorization: `Bearer ${forged}` } })).statusCode).toBe(
      401,
    );
  });

  it("returns a safe error if the backend is not configured", async () => {
    const unconfigured = createSessionHandler(() => createAccessTokenVerifier({}));
    const result = await unconfigured({ headers: { authorization: "Bearer test" } });
    expect(result.statusCode).toBe(503);
    expect(result.body).toBe(JSON.stringify({ error: "Authentication unavailable" }));
  });
});

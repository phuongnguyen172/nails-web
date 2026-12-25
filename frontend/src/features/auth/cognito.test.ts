import { createHash } from "node:crypto";
import { InMemoryWebStorage, OidcClient } from "oidc-client-ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAuthClient } from "./cognito";

const issuer = "https://cognito-idp.us-east-1.amazonaws.com/us-east-1_TestPool";
const domain = "https://test.auth.us-east-1.amazoncognito.com";
const clientId = "test-client";
const api = "http://localhost:4000";
const callback = "http://localhost:3000/vi/auth/";

let storage: InMemoryWebStorage;
let location: URL & { assign: ReturnType<typeof vi.fn> };
let replaceState: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_COGNITO_ISSUER", issuer);
  vi.stubEnv("NEXT_PUBLIC_COGNITO_CLIENT_ID", clientId);
  vi.stubEnv("NEXT_PUBLIC_COGNITO_DOMAIN", domain);
  vi.stubEnv("NEXT_PUBLIC_API_URL", api);
  storage = new InMemoryWebStorage();
  location = Object.assign(new URL(callback), { assign: vi.fn() });
  replaceState = vi.fn();
  vi.stubGlobal("window", {
    location,
    sessionStorage: storage,
    history: { replaceState },
    crypto: globalThis.crypto,
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function configuredClient() {
  const client = createAuthClient("vi");
  if (!client) throw new Error("Expected a configured client");
  return client;
}

describe("Cognito browser integration", () => {
  it("uses PKCE and exchanges a matching callback before verifying the access token", async () => {
    const client = configuredClient();
    const oidc = new OidcClient(client.manager.settings, client.manager.metadataService);
    const request = await oidc.createSigninRequest({});
    const authorize = new URL(request.url);
    expect(authorize.origin).toBe(domain);
    expect(authorize.searchParams.get("response_type")).toBe("code");
    expect(authorize.searchParams.get("code_challenge_method")).toBe("S256");
    expect(authorize.searchParams.get("redirect_uri")).toBe(callback);

    const state = authorize.searchParams.get("state");
    expect(state).toBeTruthy();
    const now = Math.floor(Date.now() / 1000);
    const payload = Buffer.from(
      JSON.stringify({ iss: issuer, aud: clientId, sub: "customer-123", iat: now, exp: now + 300 }),
    ).toString("base64url");
    const mockIdToken = `eyJhbGciOiJSUzI1NiJ9.${payload}.mock-signature`;

    const fetchMock = vi.fn(async (input: string, init?: RequestInit) => {
      if (input === `${domain}/oauth2/token`) {
        const parameters = new URLSearchParams(String(init?.body));
        expect(parameters.get("code")).toBe("mock-code");
        expect(parameters.get("redirect_uri")).toBe(callback);
        expect(
          createHash("sha256")
            .update(parameters.get("code_verifier") ?? "")
            .digest("base64url"),
        ).toBe(authorize.searchParams.get("code_challenge"));
        return Response.json({
          access_token: "mock-access-token",
          id_token: mockIdToken,
          refresh_token: "mock-refresh-token",
          token_type: "Bearer",
          expires_in: 300,
        });
      }
      if (input === `${api}/auth/session`) {
        expect(new Headers(init?.headers).get("authorization")).toBe("Bearer mock-access-token");
        return Response.json({ subject: "customer-123" });
      }
      if (input === `${domain}/oauth2/revoke`) {
        expect(new URLSearchParams(String(init?.body)).get("token")).toBe("mock-refresh-token");
        return new Response(null, { status: 200 });
      }
      throw new Error(`Unexpected mocked URL: ${input}`);
    });
    vi.stubGlobal("fetch", fetchMock);
    location.search = `?code=mock-code&state=${state}`;

    try {
      const user = await client.loadUser();
      expect(user?.profile.sub).toBe("customer-123");
      expect(replaceState).toHaveBeenCalledWith(null, "", callback);
      if (!user) throw new Error("Expected a returned user");
      expect(await client.sessionRole(user)).toBe("customer");
      await client.signOut();
      expect(location.assign).toHaveBeenCalledWith(
        `${domain}/logout?client_id=${clientId}&logout_uri=http%3A%2F%2Flocalhost%3A3000%2Fvi%2F`,
      );
      expect(await client.manager.getUser()).toBeNull();
    } finally {
      await client.manager.removeUser();
    }
  });

  it("rejects an unsolicited callback and clears the code from the URL", async () => {
    const client = configuredClient();
    location.search = "?code=unsolicited&state=unknown";
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(client.loadUser()).rejects.toThrow();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(replaceState).toHaveBeenCalledWith(null, "", callback);
  });

  it("disables account features when configuration is missing", () => {
    vi.stubEnv("NEXT_PUBLIC_COGNITO_CLIENT_ID", "");
    expect(createAuthClient("en")).toBeNull();
  });
});

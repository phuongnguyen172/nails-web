import { UserManager, WebStorageStateStore, type User } from "oidc-client-ts";
import { authPaths, languagePaths, type Language } from "../../data/languages";

export type SessionRole = "admin" | "employee" | "customer";

function secureUrl(value: string | undefined, allowLocalHttp = false) {
  if (!value) return null;
  try {
    const url = new URL(value);
    const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (url.username || url.password || url.search || url.hash) return null;
    if (url.protocol !== "https:" && !(allowLocalHttp && local && url.protocol === "http:")) {
      return null;
    }
    return url.href.replace(/\/$/, "");
  } catch {
    return null;
  }
}

export function createAuthClient(language: Language) {
  const authority = secureUrl(process.env.NEXT_PUBLIC_COGNITO_ISSUER);
  const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID?.trim();
  const domain = secureUrl(process.env.NEXT_PUBLIC_COGNITO_DOMAIN);
  const apiUrl = secureUrl(process.env.NEXT_PUBLIC_API_URL, true);
  if (!authority || !clientId || !domain || !apiUrl) return null;

  const redirectUri = new URL(authPaths[language], window.location.origin).href;
  const storage = new WebStorageStateStore({ store: window.sessionStorage });
  const manager = new UserManager({
    authority,
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid",
    userStore: storage,
    stateStore: storage,
    loadUserInfo: false,
    automaticSilentRenew: false,
    metadata: {
      issuer: authority,
      authorization_endpoint: `${domain}/oauth2/authorize`,
      token_endpoint: `${domain}/oauth2/token`,
      revocation_endpoint: `${domain}/oauth2/revoke`,
      jwks_uri: `${authority}/.well-known/jwks.json`,
    },
  });

  function request(
    user: User,
    path: "/auth/session" | "/admin/services" | `/admin/services/${string}`,
    options?: RequestInit,
  ) {
    const headers = new Headers(options?.headers);
    headers.set("Authorization", `Bearer ${user.access_token}`);
    return fetch(`${apiUrl}${path}`, {
      ...options,
      headers,
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
    });
  }

  return {
    manager,
    request,
    async loadUser(): Promise<User | null> {
      const query = new URLSearchParams(window.location.search);
      if (query.has("code") || query.has("error")) {
        try {
          return await manager.signinRedirectCallback();
        } finally {
          window.history.replaceState(null, "", redirectUri);
        }
      }

      const user = await manager.getUser();
      if (!user?.expired) return user;

      try {
        if (user.refresh_token) return await manager.signinSilent();
      } catch {
        // A failed refresh requires a new sign-in.
      }
      await manager.removeUser();
      return null;
    },
    signIn() {
      return manager.signinRedirect({ extraQueryParams: { lang: "en" } });
    },
    async sessionRole(user: User): Promise<SessionRole | null> {
      const response = await request(user, "/auth/session");
      if (!response.ok) return null;
      const body: unknown = await response.json();
      if (
        typeof body !== "object" ||
        body === null ||
        !("subject" in body) ||
        body.subject !== user.profile.sub
      )
        return null;
      const role = "role" in body ? body.role : undefined;
      return role === "admin" || role === "employee" ? role : "customer";
    },
    async signOut() {
      try {
        await manager.revokeTokens(["refresh_token"]);
      } catch {
        // Local sign-out and the hosted logout must still complete if revocation is unavailable.
      }
      await manager.removeUser();
      const logout = new URL(`${domain}/logout`);
      logout.searchParams.set("client_id", clientId);
      logout.searchParams.set(
        "logout_uri",
        new URL(languagePaths[language], window.location.origin).href,
      );
      window.location.assign(logout.href);
    },
  };
}

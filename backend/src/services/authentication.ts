import { CognitoJwtVerifier } from "aws-jwt-verify";
import { z } from "zod";

const cognitoConfig = z.object({
  COGNITO_USER_POOL_ID: z.string().regex(/^[\w-]+_\w+$/),
  COGNITO_CLIENT_ID: z.string().trim().min(1),
});

export function createAccessTokenVerifier(environment: NodeJS.ProcessEnv) {
  const config = cognitoConfig.parse(environment);

  return CognitoJwtVerifier.create({
    userPoolId: config.COGNITO_USER_POOL_ID,
    clientId: config.COGNITO_CLIENT_ID,
    tokenUse: "access",
  });
}

export type AccessTokenVerifier = Pick<ReturnType<typeof createAccessTokenVerifier>, "verify">;

type Headers = Record<string, string | undefined>;
export type Role = "customer" | "employee" | "admin";
export type Authentication = { subject: string; role: Role } | { status: 401 | 503 };
export type Authenticate = (headers: Headers) => Promise<Authentication>;

export function createAuthenticate(getVerifier: () => AccessTokenVerifier): Authenticate {
  return async (headers) => {
    const authorization = Object.entries(headers).find(
      ([name]) => name.toLowerCase() === "authorization",
    )?.[1];
    const token = authorization?.match(/^Bearer ([^\s,]+)$/i)?.[1];
    if (!token) return { status: 401 };

    let verifier: AccessTokenVerifier;
    try {
      verifier = getVerifier();
    } catch {
      return { status: 503 };
    }

    try {
      const { sub, exp, "cognito:groups": groups } = await verifier.verify(token);
      if (typeof sub !== "string" || !sub || typeof exp !== "number") return { status: 401 };
      const trustedGroups = Array.isArray(groups) ? groups : [];
      const role = trustedGroups.includes("salon-admins")
        ? "admin"
        : trustedGroups.includes("salon-employees")
          ? "employee"
          : "customer";
      return { subject: sub, role };
    } catch {
      return { status: 401 };
    }
  };
}

let verifier: AccessTokenVerifier | undefined;

export function getAccessTokenVerifier() {
  verifier ??= createAccessTokenVerifier(process.env);
  return verifier;
}

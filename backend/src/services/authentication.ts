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

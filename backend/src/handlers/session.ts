import type { APIGatewayProxyEventV2 } from "aws-lambda";
import {
  createAuthenticate,
  getAccessTokenVerifier,
  type AccessTokenVerifier,
} from "../services/authentication.ts";
import { authenticationError, json } from "./http.ts";

type SessionRequest = Pick<APIGatewayProxyEventV2, "headers">;

export function createSessionHandler(getVerifier: () => AccessTokenVerifier) {
  const authenticate = createAuthenticate(getVerifier);

  return async ({ headers }: SessionRequest) => {
    const identity = await authenticate(headers);
    if ("status" in identity) return authenticationError(identity.status);
    return json(200, identity);
  };
}

export const handler = createSessionHandler(getAccessTokenVerifier);

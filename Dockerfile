FROM node:24-bookworm-slim AS build
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

RUN npm install --global pnpm@11.25.0

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY frontend/package.json ./frontend/
RUN pnpm install --frozen-lockfile

COPY frontend/ ./frontend/

ARG NEXT_PUBLIC_COGNITO_ISSUER
ARG NEXT_PUBLIC_COGNITO_CLIENT_ID
ARG NEXT_PUBLIC_COGNITO_DOMAIN
ARG NEXT_PUBLIC_API_URL
RUN pnpm build

FROM nginx:alpine
RUN apk upgrade --no-cache busybox zlib
COPY --from=build /app/frontend/out/ /usr/share/nginx/html/
RUN sed -i -e 's/listen[[:space:]]*80;/listen 8080;/' \
    -e 's/listen[[:space:]]*\[::\]:80;/listen [::]:8080;/' /etc/nginx/conf.d/default.conf \
    && grep -Eq '^[[:space:]]*listen[[:space:]]+8080;' /etc/nginx/conf.d/default.conf \
    && nginx -t
EXPOSE 8080

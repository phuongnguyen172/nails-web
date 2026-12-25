# The Nail Studio

The public website is a static salon website with a sample service menu, a nail design gallery, and a visit section. The working salon name and business copy are placeholders. The preview shows where confirmed prices, contact information, opening hours, and a directions link will go. Stage 2 adds the backend and authentication foundation described below.

The website is available in English at `/` and Vietnamese at `/vi/`. Use the EN and VI links in the header to switch languages. Each language has its own static HTML page, document language, and localized search metadata.

## Run locally

Use Node.js 24 LTS and pnpm 11.25.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the development site](http://localhost:3000).

## Run with Docker

From the repository root, build the production image and start it locally.

```sh
docker build -t nails-web .
docker run --rm -p 127.0.0.1:8080:8080 nails-web
```

Open [the containerized site](http://127.0.0.1:8080). The image serves the Next.js static export with Nginx.

## Verify the static export

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @nails-web/frontend exec playwright install chromium
pnpm test:e2e
```

`pnpm build` writes static HTML, metadata, and assets to `frontend/out/`. Playwright serves that directory for desktop and mobile Chromium checks. Use `pnpm preview` to inspect it at [the local static preview](http://127.0.0.1:4173). Local tests reuse an active preview server.

## Stage 2 authentication foundation

The `backend/` workspace contains a Node.js 24 TypeScript REST handler for `GET /auth/session`. Its Lambda entry point is `dist/handlers/session.handler` (module `dist/handlers/session.js`, export `handler`). Each request requires `Authorization: Bearer <access-token>` and returns the verified Cognito subject, or a `401` for invalid authentication. The handler uses AWS's `aws-jwt-verify` to verify the signature, expiry, issuer, token type and app client. Cognito's `sub` claim will be the stable link to customer profiles in the next step.

The frontend uses `oidc-client-ts` to perform OAuth authorization code with PKCE through Cognito managed login. Cognito provides registration, email verification, login and password recovery. The frontend account entry pages are `/auth/` and `/vi/auth/` and are excluded from search indexing. The site's pages support English and Vietnamese. [Cognito managed login languages](https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-pools-managed-login.html#managed-login-localization) currently exclude Vietnamese, so the hosted login is requested in English.

### Connect an existing Cognito user pool

Configure an Amazon Cognito user pool with email sign-in, self-service registration, automatic email verification and password recovery. Use a public app client without a secret, an active hosted login domain, the authorization code grant and the `openid` scope. Enable token revocation and use short access-token validity. Prefer refresh token rotation. Refer to the [Cognito app client settings](https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-settings-client-apps.html).

For local development, register these exact URLs in the app client, including trailing slashes.

| Setting               | Value                                                           |
| --------------------- | --------------------------------------------------------------- |
| Allowed callback URLs | `http://localhost:3000/auth/`, `http://localhost:3000/vi/auth/` |
| Allowed sign-out URLs | `http://localhost:3000/`, `http://localhost:3000/vi/`           |

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env.local`. Fill in the public user pool ID, OIDC issuer (for example `https://cognito-idp.<region>.amazonaws.com/<pool-id>`), client ID, and hosted login domain (for example `https://<prefix>.auth.<region>.amazoncognito.com`). The backend's pool and client must match the frontend. For local development, keep the example API URL and allowed origin values. These identifiers are public configuration. The application requires no Cognito client secret.

Run the frontend and backend in separate terminals.

```sh
pnpm dev
pnpm dev:backend
```

Open `http://localhost:3000/` and select **Account**. After sign-in, Cognito returns the browser to the corresponding account page, which calls the local protected API. Sign-out clears browser session storage, attempts refresh-token revocation and redirects through Cognito's logout endpoint. Locally verified access tokens can remain usable until expiry, so keep access-token lifetimes short.

The backend can also be compiled independently with `pnpm build:backend`. In a future API Gateway HTTP API integration, route `GET /auth/session` to the Lambda handler and configure CORS for the actual frontend origin and the `Authorization` header. For a static frontend production build, supply its `NEXT_PUBLIC_` settings at build time and register the corresponding HTTPS callback and sign-out URLs in Cognito.

Without Cognito settings, the public website remains usable and the account pages show an unavailable message. Cloud resources and the customer profile database are configured in subsequent work.

## Stage 3 booking preview

Open `/booking/` or `/vi/booking/` to choose a service, technician, date, and time. Sample durations, staff eligibility, weekly work blocks, the 14-day window, the 30-minute start interval, and the sample `Asia/Ho_Chi_Minh` timezone are configured in `frontend/src/features/booking/sample-catalog.ts`. Schedule day numbers use ISO weekdays from Monday (1) through Sunday (7).

The picker lists future starts that fit the whole service within one eligible technician's work block. With no technician preference, it combines and deduplicates eligible schedules. The Temporal polyfill converts salon-local work blocks to instants and computes the date window independently of the device timezone.

Availability is illustrative. Live booking requires confirmed salon settings, appointment-aware availability on the backend, and transactional writes with database-enforced overlap prevention.

## Stage 4 staff dashboard

The first staff dashboard slice manages the service catalog at `/admin/` and `/vi/admin/`. Administrators can add and edit bilingual services, durations, prices and active status. Employees have read-only access. Sign in through **Account** to see the staff dashboard link.

Use the Cognito groups `salon-admins` and `salon-employees` for staff. A verified token without either group has customer access. Administrator membership takes precedence if both are present. Access uses the group claims in the current access token, so staff should sign in again after a membership change.

Set `DATABASE_URL` in `backend/.env` to a PostgreSQL database dedicated to the app. After installation generates Prisma Client, apply the checked-in migration to that database.

```sh
pnpm --filter @nails-web/backend db:migrate
pnpm dev:backend
```

The local adapter and the Lambda handler `dist/handlers/admin-services.handler` accept `GET /admin/services`, `POST /admin/services`, and `PUT /admin/services/{id}`. Set API Gateway CORS to allow the website origin and the `Authorization` and `Content-Type` headers for these methods. Each write validates the input on the server. Edits include a record version so concurrent saves do not overwrite each other.

The dashboard catalog is stored in PostgreSQL. The public service menu and booking preview still use their sample catalog. Appointment, customer, employee, gallery, schedule and reporting screens depend on subsequent management slices.

## Update the salon content

- Edit [the typed salon content](frontend/src/data/salon.ts) with the confirmed business name, service descriptions, display prices, and visit information. Provide English (`en`) and Vietnamese (`vi`) versions of localized fields. Prices include their currency once supplied. Use the local opening hours confirmed by the salon.
- Enter the verified phone number in international format alongside its display value. Supply a real address, map URL, and email to enable the corresponding links.
- Replace the illustrative photos with licensed salon images and update the image dimensions and both versions of the alt text. Update shared English and Vietnamese interface copy in [languages.ts](frontend/src/data/languages.ts).
- When the content is ready, set the public HTTPS origin in `salon.url` and switch off `salon.isPreview`. The next build will enable indexing, localized canonical URLs, language alternates, sitemap entries, and the social preview image metadata. The default preview requests no indexing and exports a sitemap without public URLs.

## Illustrative photos

The built-in image generation tool created the source images. Local WebP assets are in [the image directory](frontend/public/images). The rose manicure source is also cropped for the social preview.

<details>
<summary>Image prompts</summary>

**Rose manicure.** Photorealistic vertical editorial beauty photograph for a contemporary nail studio website. A single graceful hand with anatomically natural fingers and an immaculate glossy translucent soft-rose oval manicure lightly rests diagonally on a folded dusty pink satin cloth, delicate thin gold ring, warm rosy side light and sumptuous shadows. Tight crop, centered fingers fully legible, very sophisticated warm mauve and raspberry palette, authentic skin texture, medium format fashion photography, no lettering or watermark. Vertical 4:5 composition.

**Gallery.** Photorealistic nail design lookbook photographic contact sheet in landscape 3:2 ratio, exactly three equal vertical panels side by side edge to edge without any gutters. Each panel represents a different fully self-contained beauty photo with the manicure centered inside its own third for separate vertical crops. Left third: medium tan hand with glossy neutral translucent blush pink oval nails on pale rose silky fabric. Center third: medium brown hand with rich deep burgundy short rounded nails on aubergine satin. Right third: light tan hand with nude almond shaped nails and fine off-white French tips on pale peach linen. Anatomically natural fingers, intentional close-up editorial compositions, premium directional light, realistic skin and nail textures. No typography, logos or watermarks.

</details>

# The Nail Studio

Stage 1 is a static salon website with a sample service menu, a nail design gallery, and a visit section. The working salon name and business copy are placeholders. The preview shows where confirmed prices, contact information, opening hours, and a directions link will go.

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

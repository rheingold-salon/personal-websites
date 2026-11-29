### Monorepo for the websites
* [inesimdahl.de](https://inesimdahl.de) — `apps/ines-portfolio`
* [lönneker.de](https://lönneker.de) — `apps/jens-portfolio`

Shared pages, components and utilities live in `packages/shared`.

Both sites are static: every page is pre-rendered to HTML from a JSON snapshot of the entries and then hydrated by React in the browser. The sites fetch nothing at runtime.

## Development

Requires Node (version in `.nvmrc`) and pnpm (version in `packageManager`; `corepack enable` provides it).

```sh
pnpm install --frozen-lockfile
pnpm dev:1        # or dev:2 for jens-portfolio; lists are empty without entries
pnpm lint         # ESLint in both apps
pnpm test         # Vitest in packages/shared, including a build-and-render test
pnpm build        # builds both apps
```

CI (`.github/workflows/ci.yml`) runs install, lint, test and build, then renders both sites from `packages/shared/test/fixtures/entries.json` out of a copy of the build that has no `node_modules`.

## Build

`pnpm build:1` (ines) and `pnpm build:2` (jens) each produce two bundles in their app:

| Directory | Contents |
| --- | --- |
| `dist/` | Client bundle: `index.html` template and hashed assets |
| `dist-server/entry-server.js` | Self-contained ESM server bundle (all dependencies inlined) exporting `render(url, entries)`, which returns `{ html, status }` |

`render` returns status `404` for unknown routes and unknown content ids, and `200` otherwise.

## Render

`packages/shared/scripts/render.mjs` turns a build and an entries snapshot into the static site. It needs Node 22 or later and nothing else, not even `node_modules`.

```sh
node packages/shared/scripts/render.mjs \
  --client apps/ines-portfolio/dist \
  --server apps/ines-portfolio/dist-server/entry-server.js \
  --entries entries.json \
  --site ines \
  --origin https://www.inesimdahl.de \
  --out site/
```

`--out` must be missing or empty. The script keeps the entries whose `site` equals `--site` and writes:

| Path | Page |
| --- | --- |
| `index.html` | Home page; embeds every entry of the site with `text` cut to 400 characters |
| `impressum/index.html` | Impressum |
| `content/<id>/index.html` | One per entry, including entries with an `external_link`; embeds only that entry |
| `404.html` | Not-found page, without canonical link |
| `sitemap.xml` | `/`, `/impressum` and every `/content/<id>`, as absolute URLs on `--origin` (an internationalised domain is written in its ASCII form) |
| `robots.txt` | Allows everything and points at the sitemap |
| everything else | Copied unchanged from `--client` |

Each page has its own `<title>`, `<meta name="description">` and `<link rel="canonical" href="<origin><path>">` (paths without trailing slash). The embedded entries sit in `<script id="entries" type="application/json">` with `<` escaped, and the client hydrates from them.

The server should answer `/impressum` and `/content/<id>` with the matching `index.html` and unknown paths with `404.html` and status 404. Images are served from the same origin under `/media/<image_path>`.

The script exits non-zero and writes nothing when the entries file is not a JSON array, when any entry fails validation, or when no entry belongs to the site.

## Entry schema

The entries file is a JSON array of objects with these fields; other fields are dropped.

```json
{"id": 12, "site": "ines", "content_type": "blog", "title": "…", "text": "…", "date": "2024-03-01", "image_path": "0dseoc6btqxc.jpg", "video_url": "", "external_link": ""}
```

| Field | Type |
| --- | --- |
| `id` | Positive integer, unique across the file |
| `site` | `ines` or `jens` |
| `content_type` | `blog`, `publication` or `media_appearance` |
| `title` | Non-empty string |
| `text` | String |
| `date` | `YYYY-MM-DD` |
| `image_path` | String, possibly empty; shown as `/media/<image_path>`, no image when empty |
| `video_url` | String, possibly empty; for a `media_appearance`, the thumbnail links to it, or without thumbnail it is embedded (YouTube, Vimeo) |
| `external_link` | String, possibly empty; when set, the card opens it in a new tab instead of `/content/<id>` |

Lists show the entries of one `content_type`, newest `date` first, then highest `id`. Navigating between pages loads the next pre-rendered page, so each page only needs the entries it embeds. Each site only ever sees its own entries, because the renderer embeds nothing else.

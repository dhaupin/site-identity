# Deploy site-identity

Three surfaces, three hosts: the landing on Cloudflare Pages, the docs on the family's GitHub Pages host, and the package on npm. Nothing here needs a database, a key, or a server - the rig is static all the way out.

## The landing (Cloudflare Pages)

A Pages project connected to https://github.com/dhaupin/site-identity. `main` is production; every other branch gets a preview at `<branch>.site-identity.pages.dev`, which is how a copy change gets reviewed before it ships.

Project settings, exactly (Cloudflare is case-sensitive; `Web` is not `web`):

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Root directory | `web` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | `22` (Pages env var `NODE_VERSION`; `web/package.json` requires `>=20.19`) |

The build runs `prestruct build`: it prerenders every route into `dist/` and injects the brand meta from `web/ssr.config.js`, which reads the one identity file. A healthy build ends with `7/7 pages rendered` - the routes are `/`, `/why`, `/what`, `/how`, `/kit`, `/terms`, `/privacy`. `dist/robots.txt` comes from the `robots` block in `site.config.js`, `dist/404.html` is the prerendered not-found page, and `web/public/_headers` (the CSP) plus `_redirects` (no SPA fallback, on purpose) are copied into `dist/`.

Custom domain: `site-identity.creadev.org` - Pages -> Custom domains -> add; the zone is on Cloudflare, so the CNAME is created for you. Add it before the first production deploy: the canonical, OG and JSON-LD tags all carry `https://site-identity.creadev.org`, so a `pages.dev` host would ship the wrong URLs.

The same build, proved locally before trusting a dashboard:

```bash
cd web && rm -rf node_modules dist && npm ci && npm run build
```

Verify a deploy:

```bash
curl -sI https://site-identity.creadev.org/ | head -3                            # 200 + the CSP from _headers
curl -s -o /dev/null -w '%{http_code}\n' https://site-identity.creadev.org/kit/ # 200, the prerendered route
```

Cloudflare's Pretty URLs answers `/kit` with a 308 to `/kit/` - that is the trailing-slash normalization, not the SPA fallback loop, and it is why `_redirects` carries no `/* /index.html 200` rule.

## The docs (GitHub Pages, the shared freestruct lane)

`.github/workflows/docs-deploy.yml` calls the family's shared docs lane and deploys on `main` and `staging`.

The docs are a **path on the family host**, not a subdomain: https://docs.creadev.org/site-identity/. `docs.creadev.org` is the custom domain of the `dhaupin/dhaupin.github.io` user site, so every project repo is served under `docs.creadev.org/<repo>`; this project needs no custom domain of its own, only its repo name to match the path.

- Pages source: GitHub Actions (Settings -> Pages), once.
- `docs.baseurl` is `/site-identity`, generated from `site.config.js` into `docs/_config.yml` by `npm run sync`. An identity edit without a sync is refused by `npm run sync:check` in CI.
- Because the baseurl is a path, an internal docs link carries it (`/site-identity/api/`). `coreforge check` names the prefix a root-relative link is missing.

## The package (npm)

The runbook is [docs/release.md](https://docs.creadev.org/site-identity/release/). Short form: 0.9.0 goes out by hand from the phone lane, and from 1.0.0 the lane publishes on a `v*` tag through Trusted Publishing (OIDC).

The lane is `workflow_dispatch` only until the tree opts in, which is one line in `site.config.js`:

```js
release: { publishers: ['npm'], refuseZero: false, tagTrigger: true },
```

then `npm run sync` and commit the rendered lane. Until then a tag pushes nothing - the shell's default for a stamped site, because a private package cannot cut.

## The first push

1. `npm install` and `npm install --prefix web`; commit both lockfiles (`check-lock` holds them to the manifests).
2. `npm test` and `npx coreforge doctor .`.
3. `npm run sync` before committing any identity edit.

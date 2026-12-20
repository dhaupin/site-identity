---
permalink: deploy/
layout: default
title: Deploy
description: The landing on Cloudflare Pages, the docs on the family's Pages host, and the package on npm - the settings, the traps, and the checks that prove a deploy.
nav_order: 3
---

Three surfaces, three hosts: the landing on Cloudflare Pages, the docs on the family's GitHub Pages host, and the package on npm. Nothing here needs a database, a key, or a server - the rig is static all the way out.

## The landing (Cloudflare Pages)

A Pages project connected to [dhaupin/site-identity](https://github.com/dhaupin/site-identity). `main` is production; every other branch gets a preview at `<branch>.site-identity.pages.dev`, which is how a copy change gets reviewed before it ships. The project settings are exact, and Cloudflare is case-sensitive: root directory `web` (lowercase - `Web` is a different directory and fails before the build starts), build command `npm run build`, build output directory `dist`, framework preset None. Node comes from `web/.nvmrc`, so the build runs on the same version CI does with no environment variable to remember.

The build runs `prestruct build`: it prerenders every route into `dist/` and injects the brand meta from `web/ssr.config.js`, which reads the one identity file. A healthy build ends with `8/8 pages rendered`. `dist/robots.txt` comes from the `robots` block in `site.config.js`, `dist/404.html` is the prerendered not-found page, and `web/public/_headers` (the CSP) plus `_redirects` (no SPA fallback, on purpose) are copied into `dist/`.

The custom domain is `site-identity.creadev.org`. Add it in the project's Custom domains tab before the first production deploy: the canonical, Open Graph and JSON-LD tags all carry that URL, so a `pages.dev` host would ship the wrong ones. The zone is on Cloudflare, so the CNAME is created for you.

The same build, proved locally before trusting a dashboard:

```bash
cd web && rm -rf node_modules dist && npm ci && npm run build
```

Then verify the deploy:

```bash
curl -sI https://site-identity.creadev.org/ | head -3                            # 200 + the CSP from _headers
curl -s -o /dev/null -w '%{http_code}\n' https://site-identity.creadev.org/kit/ # 200, the prerendered route
```

Cloudflare's Pretty URLs answers `/kit` with a 308 to `/kit/`. That is the trailing-slash normalization, not the SPA fallback loop, and it is why `_redirects` carries no `/* /index.html 200` rule.

## The docs (GitHub Pages, the shared freestruct lane)

`.github/workflows/docs-deploy.yml` calls the family's shared docs lane and deploys on `main` and `staging`.

The docs are a path on the family host, not a subdomain: <https://docs.creadev.org/site-identity/>. `docs.creadev.org` is the custom domain of the `dhaupin/dhaupin.github.io` user site, so every project repo is served under `docs.creadev.org/<repo>`; this project needs no custom domain of its own, only its repo name to match the path. Set the Pages source to GitHub Actions once, in Settings -> Pages.

`docs.baseurl` is `/site-identity`, generated from `site.config.js` into `docs/_config.yml` by `coreforge sync`. An identity edit without a sync is refused by `sync --check` in CI. Because the baseurl is a path, an internal docs link carries it (`/site-identity/api/`), and `coreforge check` names the prefix a root-relative link is missing.

## The package (npm)

The runbook is [the release page](/site-identity/release/). Short form: 0.9.0 went out by hand from the phone lane, and from 1.0.0 the lane publishes on a `v*` tag through Trusted Publishing (OIDC).

The lane is `workflow_dispatch` only until the tree opts in, which is one line in `site.config.js` - `tagTrigger: true` on the `release` block - followed by a sync and a commit of the rendered lane. Until then a tag pushes nothing, which is the shell's default for a stamped site: a private package cannot cut.

## The first push

Install both manifests (`npm install` and `npm install --prefix web`) and commit both lockfiles - `check-lock` holds them to the manifests. Then `npm test` and `npx coreforge doctor .`. And run `coreforge sync` before committing any identity edit.

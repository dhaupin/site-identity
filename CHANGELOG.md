# Changelog

All notable changes to site-identity are recorded here.

Format: [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.1] - 2026-12-21

### Fixed

- `url` and `docs.host` are origins now, and a value that carries more is refused with the reason (#2). `https://u:p@example.com` used to pass: every consumer joins the url, so prestruct baked the credentials into each page's `canonical` and `og:url` and freestruct into the sitemap. `#top` and `?a=1` passed too, and composed into `https://example.com#top/why/`, which cannot resolve. A path is refused as a path, not as a missing scheme - the old message told a reader with `https://example.com/sub` to add a scheme it already had.
- A port is still an origin (`http://localhost:4000` is a legitimate preview), and the rule is applied to `docs.host`, not to the composed `docs.url` - the mount is a path on purpose.

## [1.0.0] - 2026-12-20

1.0.0 is the typed cut, and the one where the tag becomes the release. The contract does not move: the four exports, the defaults and the checks are 0.9.0's, and a caller who installed 0.9.0 has nothing to change. What 1.0.0 adds is what a reader can lean on.

### Added

- `lib/site-identity.d.ts` and the `types` condition in `exports`: `defineSite`, `validateSite`, `defaultsFor`, `slug`, plus `SiteConfig`, `SiteDefaults`, `DefinedSite` and the field interfaces. `strict` with `nodenext` resolution compiles against it, and `name` and `url` are required at the type level exactly as they are at runtime.
- The declarations keep an index signature on every interface. A site's identity carries brand data this package does not own, so an extra key passes through untouched and only the fields the package reads are named - which is why completion works and a typo in an extra key is not this package's business.

### Changed

- The publish lane triggers on a `v*` tag, declared as `tagTrigger: true` in the identity's `release` block and rendered into the lane by `coreforge publish declare`. Authentication is npm Trusted Publishing (OIDC), so no publish token exists in the tree, the environment, or a secret store.
- A `url` with a trailing slash is refused with the fix in the message ("drop the trailing slash") rather than only quoting the value back.

### Fixed

- `docs.baseurl` could default to `/` for a name with no ASCII letters or digits, because the slug of such a name is empty. `/` is the one shape a reader cannot prefix onto a link, so `validateSite` now refuses that case and asks for an explicit baseurl.

## [0.9.0] - 2026-12-20

The first cut, published by hand from a phone (the recipe is in [the release runbook](https://docs.creadev.org/site-identity/release/)). Trusted Publishing takes over at 1.0.0, where the TypeScript declarations land.

### Added

- `defineSite(config)` - validates a site identity, fills the obvious defaults, and returns the object. No runtime, no dependencies.
- `validateSite(config)` - the same checks as `string[]`, for a reader that loads the file another way.
- `defaultsFor(config)` and `slug(name)` - the defaults alone, and the path segment they use.
- The checks the family learned the hard way: `docs.host` must carry its scheme (a scheme-less host bakes a broken-link failure into the docs lane), and `docs.baseurl` is `""` for a root mount or `/sub` with no trailing slash.
- The phone publish lane (`scripts/ship-from-download.cjs`) and the npm release lane (`.github/workflows/publish.yml`).
- The landing, prerendered by prestruct and served by Cloudflare Pages at https://site-identity.creadev.org, and the docs lane on GitHub Pages - both reading the same identity file.
- The docs mounted at a path (`docs.creadev.org/site-identity`) rather than a subdomain: `docs.host` and `docs.baseurl` carry the split, so one host serves every family package.

### Changed

- The package is named `site-identity`. npm's typosquat guard normalizes `site.config` to the taken `siteconfig`, and the dotted and hyphenated spellings are blocked for the same reason, so the package name and the identity filename are two different things on purpose.
- The module is `lib/site-identity.mjs`. The file it validates is still `site.config.js` - that name is the shell's contract, and it is what every family tool imports.

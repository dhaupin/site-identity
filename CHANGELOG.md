# Changelog

All notable changes to site-identity are recorded here.

Format: [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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

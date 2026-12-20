# Changelog

All notable changes to site-identity.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), [SemVer](https://semver.org/).

## [Unreleased]

## [0.9.0] - 2026-12-19

The first cut, published by hand from a phone (the recipe is in [docs/release.md](https://docs.site-identity.creadev.org/release/)). Trusted Publishing takes over at 1.0.0, where the TypeScript declarations land.

### Added

- `defineSite(config)` - validates a site identity, fills the obvious defaults, and returns the object. No runtime, no dependencies.
- `validateSite(config)` - the same checks as `string[]`, for a reader that loads the file another way.
- `defaultsFor(config)` and `slug(name)` - the defaults alone, and the path segment they use.
- The checks the family learned the hard way: `docs.host` must carry its scheme (a scheme-less host bakes a broken-link failure into the docs lane), and `docs.baseurl` is `""` for a root mount or `/sub` with no trailing slash.
- The phone publish lane (`scripts/ship-from-download.cjs`) and the npm release lane (`.github/workflows/publish.yml`).

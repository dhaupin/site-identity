---
permalink: release/
layout: default
title: Release
description: How this package publishes - a manual 0.9 from a phone, then npm Trusted Publishing on every tag from 1.0.
nav_order: 3
---

# Release

The package publishes to npm through the coreforge release lane (`.github/workflows/publish.yml`). The first version is manual on purpose: Trusted Publishing needs the package to exist before npm can bind a publisher to it.

## 0.9.0 - manual, from a phone (shipped 2026-12-20)

0.9.0 is on npm: it was published by hand from a phone, and the recipe below is the one that cut it. The lane stays in the tree because a retry, or a package whose first cut has to happen again, needs the same door.

The phone lane is `scripts/ship-from-download.cjs`. It stages a GitHub zip into the Termux home, installs, and publishes with a token that never lands in a file or in the log:

```bash
# in Termux, after downloading the repo zip from GitHub
NPM_TOKEN=<token> node scripts/ship-from-download.cjs \
  --target /storage/emulated/0/Download/site-identity-main/site-identity-main \
  --root ~/web/site-identity-main --clean
```

The script refuses a tree with no `package.json`, a staging root on shared storage, and a staging root that is not empty. `--dry-run` stops before the publish. The repo's `prepublishOnly` gate runs exactly as it would on CI.

## 1.0.0 - Trusted Publishing (OIDC)

The lane is armed as of 1.0.0: `release: { publishers: ['npm'], refuseZero: false, tagTrigger: true }` in `site.config.js`, rendered into `publish.yml` by `coreforge publish declare`. From here a `v*` tag is the release, and authentication is OIDC - there is no publish token in the tree, the environment, or a secret store.

The runbook for the next cut:

1. Bump `package.json` and `web/package.json` together, add the CHANGELOG entry and the release post, then run the battery: `npm test`, `npm run check`, `npm run sync:check`.
2. Confirm the npm trusted publisher names repository `dhaupin/site-identity`, workflow `publish.yml`, environment `npm`.
3. Tag and push:

```bash
git tag vX.Y.Z
git push origin vX.Y.Z
```

The lane refuses a tag that disagrees with the packaged version and refuses a 0.x cut, so the tag is the release.

## What 1.0.0 added

The TypeScript declarations: `lib/site-identity.d.ts` plus the `types` condition in `exports`, so an editor completes the field names and `name`/`url` are required at the type level as they are at runtime. The declarations were held back from 0.9.0 on purpose - the first OIDC release should have a reason to be 1.0.

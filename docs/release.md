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

Once 0.9.0 exists on npm:

1. Arm the tag trigger: `release: { publishers: ['npm'], refuseZero: false, tagTrigger: true }` in `site.config.js`, then `npm run sync`. Until this line exists the lane is `workflow_dispatch` only, so tagging 0.9.0 pushes nothing (which is what we want - 0.9.0 is cut by hand).
2. On npmjs.com, open the package settings and add a trusted publisher: repository `dhaupin/site-identity`, workflow `publish.yml`, environment `npm`.
3. Bump `package.json` and `web/package.json` to `1.0.0`, add the CHANGELOG entry, and run the battery (`npm test`, `npm run check`, `npm run sync:check`).
4. Tag and push:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The lane refuses a tag that disagrees with the packaged version and refuses a 0.x cut, so the tag is the release.

## What 1.0.0 adds

0.9.0 ships the contract as JavaScript. 1.0.0 adds the TypeScript declarations (`lib/site-identity.d.ts` plus the `types` condition in `exports`) so editors complete the field names - the one change held back so the first OIDC release has a reason to be 1.0.

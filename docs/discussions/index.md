---
permalink: discussions/
layout: default
title: Release Posts
description: Release posts for site-identity.
---

# Release posts

One post per release, named `announcing-vX.Y.Z.md`, living in `docs/discussions/` beside the changelog it summarizes. The raw markdown is the announcement: view source, copy, strip the frontmatter, post.

## The conventions

- One file per release, named after the version.
- Frontmatter carries `permalink`, `layout`, `title`, `description`, plus `version`; the permalink is `discussions/announcing-vX.Y.Z/` with the trailing slash.
- Write the post against the released version, not the dev tree.
- `npm run check` gates these pages like every other docs page (the shell's docs gates: frontmatter, links, style).

## The index

- [Announcing v0.9.0](/site-identity/discussions/announcing-v0.9.0/) - the first cut: four exports, the checks the family learned from broken deploys, and a phone as the publisher.
- [Announcing v1.0.1](/site-identity/discussions/announcing-v1.0.1/) - the origin rule: credentials, a query, a fragment and a path are refused with the reason, so a config cannot publish a password in its canonical links.
- [Announcing v1.0.0](/site-identity/discussions/announcing-v1.0.0/) - the typed cut: declarations for the four exports, a tag-triggered OIDC lane, and two edges found before the release.

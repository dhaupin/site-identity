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
- `npm run lint:docs` gates these pages like every other docs page.

## The index

- [Announcing v0.9.0](/site-identity/discussions/announcing-v0.9.0/) - the first cut: four exports, the checks the family learned from broken deploys, and a phone as the publisher.
- [Announcing v1.0.0](/site-identity/discussions/announcing-v1.0.0/) - the typed cut: declarations for the four exports, a tag-triggered OIDC lane, and two edges found before the release.

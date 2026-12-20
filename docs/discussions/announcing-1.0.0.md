---
permalink: discussions/announcing-v1.0.0/
layout: default
title: Announcing site-identity v1.0.0
description: v1.0.0 types the contract and makes the tag the release - declarations for the four exports, npm Trusted Publishing instead of a token, and two edges found in the pass before the cut.
version: 1.0.0
nav_order: 2
---

# Announcing site-identity v1.0.0

1.0.0 is a small release on purpose. The four exports are 0.9.0's, the checks are 0.9.0's, and a tree that installed 0.9.0 has nothing to change. What 1.0.0 adds is the two things a first release cannot have: declarations a TypeScript editor can read, and a publish lane that needs no secret.

## What 1.0 means here

It means the shape is settled: `name` and `url` required, an optional `docs` block, and the two vocabularies every reader shares (`nav` and `routes`). A change to any of those now costs a major version, which is the point of saying 1.0 out loud. It also means the package is done growing for a while - a feature that needs a dependency belongs in a sibling, not here.

## The declarations

`lib/site-identity.d.ts` ships in the tarball and is wired through the `types` condition in `exports`, so there is no `@types` package to install. It names the four functions and the interfaces behind them - `SiteConfig`, `SiteDefaults`, `DefinedSite`, `SiteDocs`, `SiteNavItem`, `SiteRoute` - and `defineSite()` returns `DefinedSite`, where the defaults are no longer optional:

```ts
import { defineSite, type SiteConfig } from 'site-identity'

const config: SiteConfig = { name: 'acme', url: 'https://acme.example.com' }
const site = defineSite(config)
site.description // string, not string | undefined
```

Two decisions are worth stating. `name` and `url` are required at the type level because they are required at runtime: `// @ts-expect-error` sits on a config missing them in the consumer proof, and the compiler agrees. And every interface keeps an index signature, because a site's identity carries brand data this package does not own - the theme, the apps, the legal block. An extra key passes through untouched. That is also the honest limit of the types: they complete the fields this package reads, and they will not catch a typo in a key it has never heard of.

## The lane

From 1.0.0 the tag is the release. `tagTrigger: true` in the identity's `release` block renders a `push: tags: ['v*']` trigger into `publish.yml`, and the lane authenticates through npm Trusted Publishing, so there is no publish token in the tree, in the environment, or in a secret store. The lane refuses a tag that disagrees with the packaged version and refuses a 0.x cut, so a tag either publishes exactly what the manifest says or publishes nothing.

## Two edges the pass found

Before cutting 1.0.0 the tree got a deliberate pass, and it turned up two things 0.9.0 would have accepted:

- A name with no ASCII letters or digits slugs to an empty string, so the default `docs.baseurl` became `/` - the one shape a reader cannot prefix onto a link. `validateSite` now refuses it and asks for an explicit baseurl.
- A `url` with a trailing slash was refused, but the message only quoted the value back. It now names the fix.

Neither changes the contract; both are the kind of thing a version should pay for once and a test should hold. There are sixteen tests now, including the census that keeps `package.json` and `web/package.json` equal and refuses a version with no dated CHANGELOG heading.

## Receipts

The published tarball is five files and 15.5 kB unpacked. The declarations compile under `strict` with `nodenext` resolution against a packed install, not the working tree, and the runtime resolves through the same `exports` map. The landing and the docs both read the identity file the package validates, which is the only proof this package can offer: it is used by the site that documents it.

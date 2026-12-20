---
permalink: api/
layout: default
title: API
description: defineSite, validateSite, defaultsFor, slug - the whole surface, with the checks and the defaults.
nav_order: 2
---

# API

Four exports, no runtime.

## `defineSite(config)`

Validates, defaults, returns. Throws a `site-identity: N error(s):` error listing every failure when the config is invalid.

```js
const site = defineSite({ name: 'acme', url: 'https://acme.example.com' })
site.description // 'acme - a site.'
```

The input object is never mutated; the returned object is a copy with the defaults filled.

## `validateSite(config)`

The same checks, returning `string[]` instead of throwing. An empty array means valid.

```js
validateSite({ name: '', url: 'acme.example.com' })
// ['name: required - a non-empty string',
//  'url: must be an http(s) origin like https://example.com, got "acme.example.com"']
```

### The checks

- `name`: required, a non-empty string.
- `url`: required, an http(s) origin. A trailing slash is refused with the fix in the message, because the origin is what the canonical tags are built from.
- `description` / `author`: non-empty when present.
- `repo`: an http(s) URL when present.
- `docs.host`: an http(s) origin. The scheme is required, because a scheme-less host turns every internal doc link into a broken relative path.
- `docs.baseurl`: `""` (a root mount) or `/sub` (a deploy path); no trailing slash.
- `docs.url`: an http(s) URL when present.
- `docs`: needs a `host` or a `url`.
- `docs.baseurl`: when `docs.host` is given and no baseurl is, the name must slug to something - a name with no ASCII letters or digits would default the path to `/`, so that case asks for an explicit `docs.baseurl`.
- `nav[i]`: a `label` and a `to` or an `href`.
- `routes[i].path`: starts with `/`.

## `defaultsFor(config)`

The defaults alone, for a reader that owns its own merge:

| field | default |
| --- | --- |
| `description` | `<name> - a site.` |
| `author` | `name` |
| `wordmark` | `{ accent: name.slice(0, 4), rest: name.slice(4) }` |
| `maker` / `org` | the name and the site URL |
| `docs.baseurl` | `/<slug(name)>` when `docs.host` is given |
| `docs.url` | `docs.host` + `docs.baseurl` |

## `slug(name)`

Lowercase, non-alphanumerics collapsed to `-`, no leading or trailing dash: `Site Identity` becomes `site-identity`.

## Types

The package ships its own declarations (`lib/site-identity.d.ts`), wired through the `types` condition in `exports`, so an editor completes the field names with no `@types` package to install:

```ts
import { defineSite, type SiteConfig, type DefinedSite } from 'site-identity'

const config: SiteConfig = { name: 'acme', url: 'https://acme.example.com' }
const site: DefinedSite = defineSite(config)
site.description // string - the default is filled
site.docs?.url   // string | undefined - only when a docs block was given
```

`name` and `url` are required at the type level as they are at runtime. Every interface carries an index signature, because a site's identity holds brand data this package does not own: an extra key passes through and only the fields the package reads are named.

---
title: What it does
description: defineSite() checks the shape, fills the defaults, and returns the object. The checks, the defaults, and the errors, in one place.
nav_order: 5
---

`defineSite()` does three things, in this order: it validates, it defaults, and it returns. There is nothing else in the package.

## It validates

- `name` and `url` are required. The URL must be an http(s) origin, not a path and not a bare host.
- `docs.host` must carry its scheme. A scheme-less host turns every internal doc link into a broken relative path, and the failure lands at deploy time, far from the typo.
- `docs.baseurl` must be `""` for a root mount or `/sub` for a deploy path. A trailing slash is refused, because the reader prefixes it onto `/`-rooted links.
- `nav` entries need a `label` and a `to` (an internal route) or an `href` (an external surface).
- `routes` entries need a `path` that starts with `/`.

Every failure is one line that names its field, and every failure is reported in the same pass.

## It defaults

| field | default |
| --- | --- |
| `description` | `<name> - a site.` |
| `author` | `name` |
| `wordmark` | the name split at four characters |
| `maker` / `org` | the name and the site URL |
| `docs.baseurl` | `/<slug(name)>` when a `docs.host` is given |
| `docs.url` | `docs.host` + `docs.baseurl` |

A value you set is never replaced. The input object is never mutated.

## It returns

The same object with the defaults filled, so a reader can use it directly:

```js
const site = defineSite({ name: 'acme', url: 'https://acme.example.com' })
site.description // 'acme - a site.'
site.docs?.baseurl // undefined - no docs block was given
```

If you would rather not throw at import time, `validateSite(config)` runs the same checks and returns an array of lines instead.

---
permalink: discussions/announcing-v1.0.1/
layout: default
title: Announcing site-identity v1.0.1
description: v1.0.1 makes url and docs.host mean what they say - an origin, not any http string. Credentials, a query, a fragment and a path are each refused with the reason, so a config cannot publish a password in its canonical links.
version: 1.0.1
nav_order: 3
---

# Announcing site-identity v1.0.1

`url` and `docs.host` are origins. That was the intent of 0.9.0 and 1.0.0, and it was not what the code checked: the rule was "starts with `http(s)://` and has no whitespace", which accepts `https://user:pass@docs.example.com`, `https://docs.example.com/?a=1`, `https://docs.example.com/#top` and `https://docs.example.com/sub`.

None of those is an origin, and all four travel. A `docs.host` is written verbatim into the docs lane's `_config.yml` as `url:`, and that value is joined into every canonical link, every `og:url` and every sitemap entry the lane emits. A credential in that field is not a formatting nit; it is a password on a published page, and every gate passed while it happened.

## The rule, and the sentence for each shape

One strict origin rule replaces the loose one: a scheme, a host and an optional port, and nothing else. Each refusal names the part to remove, because "must be an origin" does not tell an author what to delete:

- `carries credentials (user:pass@) - they would be published in every canonical, og:url and sitemap entry`
- `carries a query (?...)`
- `carries a fragment (#...)`
- `carries a path (/...)`
- a trailing slash gets its own hint: `drop the trailing slash`, since `https://example.com/` is the one near-miss an author makes on purpose

A port stays legal, because a preview deployment is an origin too and refusing it would push those trees back to hand-editing.

## What a tree has to do

Nothing, unless it was publishing something it should not have been. The four exports keep their shapes and `validateSite` still returns `string[]`, so this is a patch: `npm i -D site-identity@1.0.1`. A config that passed before still passes unless it carried credentials, a query, a fragment or a path in `url` or `docs.host` - and if it did, the new message says which one.

The family moved with it in the same round. coreforge dropped the copy of the origin regex it had grown while this hole was open, so the shell now reports the package's sentence instead of a second one of its own. freestruct validates the identity it reads at load through `validateSite`, which turns a credential-bearing `url` into a fatal config error before it can be joined into a page. prestruct holds its declaration, its engine config and its docs lane to the contract in test.

```bash
npm i -D site-identity@1.0.1
```

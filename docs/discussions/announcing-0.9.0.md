---
permalink: discussions/announcing-v0.9.0/
layout: default
title: Announcing site-identity v0.9.0
description: v0.9.0 ships the identity contract as one zero-dependency module - four exports, the checks the family learned from broken deploys, and a phone as the first publisher.
version: 0.9.0
nav_order: 1
---

# Announcing site-identity v0.9.0

v0.9.0 is the first cut of a package that does very little on purpose. It exports four functions over one object, has no dependencies and no runtime, and the published tarball is four files and 11 kB. What it adds is a contract: the name, the URL, the docs host, and the nav are written once, validated once, and read by every tool that builds the site.

## The problem it is a fix for

A site of any size is built by more than one tool. This one is built by three: a bundler that prerenders the landing, a Jekyll rig that builds the docs, and a CI lane in YAML that publishes the package. None of them can import the others, so the same handful of facts gets copied into each by hand. The copies are right on the day they are written and wrong by the third release, because nothing in any of them notices when another moves.

The family had already paid for that three times: a landing that shipped one URL while the docs shipped last spring's, a rebrand that turned into a grep across three languages plus the manifest, the social card, and the sitemap, and a newcomer copying the config that worked along with the mistake in it - a docs host with no scheme, a baseurl with a trailing slash - because nothing stated the rule until a deploy failed.

## What is in the box

Four exports, one object:

- `defineSite(config)` validates, fills the defaults, and returns the object. It throws with every failure named, so a wrong identity fails the build that imports it rather than the deploy that serves it.
- `validateSite(config)` runs the same checks and returns the failures as `string[]`, for a reader that loads the identity some other way - a test, a linter, a script that wants to report rather than throw.
- `defaultsFor(config)` is the defaults alone, for a reader that owns its own merge.
- `slug(name)` is the path segment the docs default uses.

The checks are the ones this family learned from real breakage. `name` and `url` are required, and the URL must be an http(s) origin. `docs.host` must carry its scheme, because a scheme-less host turns every internal doc link into a broken relative path and the failure lands at deploy time, far from the typo. `docs.baseurl` is `""` for a root mount or `/sub` for a deploy path, never a trailing slash, because the docs layer prefixes it onto root-relative links. A `nav` entry needs a `label` and either a `to` for an internal route or an `href` for an external surface, and a `routes` entry needs a `path` that starts with `/`.

Nothing is replaced that you set, and the input object is never mutated. `defineSite()` returns the same object with the gaps filled.

## How it shipped

0.9.0 was published from a phone. Trusted Publishing needs a package to exist before npm can bind a publisher to it, so the first cut is manual: `scripts/ship-from-download.cjs` stages the repo into Termux, runs the same `prepublishOnly` gate CI runs, and publishes with a token that never lands in a file or in a log. The recipe is on [the release page](/site-identity/release/).

The two surfaces this site is made of went up the same day, and both read the file the package validates: the landing prerendered by prestruct and served by Cloudflare Pages at <https://site-identity.creadev.org>, and the docs on the family's Pages host at <https://docs.creadev.org/site-identity/>.

## What 1.0.0 adds

TypeScript declarations - `lib/site-identity.d.ts` plus the `types` condition in `exports` - so an editor completes the field names and a typo in a config is caught before the file is ever imported. 1.0.0 also moves the publish to Trusted Publishing, which means the tag is the release and no token exists anywhere. The declarations were held back on purpose: the first OIDC release should have a reason to be 1.0.

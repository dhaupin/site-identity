---
title: Why one identity
description: A site is built by more than one tool, and each one is told the same facts separately. What that costs, and why one validated file is the alternative.
nav_order: 4
---

A site of any size is built by more than one tool. A bundler builds the landing, a static site generator builds the docs, and a CI lane in YAML builds the release. None of them can import the others, so the name, the public URL, the docs host, and the nav get copied into each one by hand.

The copies are correct on the day they are written and wrong by the third release, because nothing in any of the three notices when the other two move.

## What the copying costs

**The halves drift.** The landing ships one URL and the docs ship the one somebody typed into a config last spring. The tab title and the sitemap disagree about what the site is called, and every build is green through all of it.

**A rebrand is a hunt.** Renaming the site means grepping three languages for the old string, plus the manifest, the social card, the sitemap, and the structured data. Each miss stays invisible until a reader sees the old name.

**The contract is learned by imitation.** A newcomer copies the file that works and inherits its mistakes - a host with no scheme, a baseurl with a trailing slash - because nothing states the rule until a deploy fails.

## What one file changes

`site-identity` is the smallest version of the fix: the identity is an object, the object is validated once, and every reader imports it.

- **The rules are stated where the file is written**, not discovered at deploy time.
- **Every error names its field**, and all of them are reported together.
- **The defaults are visible**, so a site says only what it means and inherits the rest.

It is not a framework. There is no build step, no plugin, and no runtime: `defineSite()` returns the object you gave it, with the defaults filled. What it adds is the contract.

---
title: The struct family
description: site-identity is one piece of a family that ships static sites from one identity - the shell that stamps them, the engine that prerenders them, and the docs layer they publish.
nav_order: 7
---

`site-identity` is the smallest piece of a family that ships static sites from one identity file. Three siblings do the building, and each of them reads the same object this package validates.

## coreforge - the shell

The rig a new site is stamped from: a React/Vite landing that prerenders, a Jekyll docs lane, and the CI and release plumbing, with the brand as data instead of a copy per tool. It is the first consumer of this package - `coreforge create` asks for the identity, and every later verb (`sync`, `build`, `check`, `doctor`) reads the file it wrote.

- site: [coreforge.creadev.org](https://coreforge.creadev.org)
- docs: [docs.creadev.org/coreforge](https://docs.creadev.org/coreforge/)
- source: [dhaupin/coreforge](https://github.com/dhaupin/coreforge)

## prestruct - the prerender engine

The engine that compiles the landing's app graph and prerenders every route into `dist/`, injecting the brand meta - title, canonical, Open Graph, Twitter card, JSON-LD - from the identity. Its config is an adapter over the identity file: the `web/ssr.config.js` this site ships is exactly that adapter, and it imports the same `site.config.js` the docs lane reads.

- site: [prestruct.creadev.org](https://prestruct.creadev.org)
- npm: [prestruct](https://www.npmjs.com/package/prestruct)
- source: [dhaupin/prestruct](https://github.com/dhaupin/prestruct)

## freestruct - the docs layer

The Jekyll layer the docs lane calls. It reads `docs/_config.yml`, which `coreforge sync` generates from the identity: the title, the description, the baseurl, the edit URL, the npm URL, and the nav. A page that exists on both halves - like this one - lives once in `web/src/shared/` and is projected into `docs/` from there.

- site: [freestruct.creadev.org](https://freestruct.creadev.org)
- npm: [freestruct](https://www.npmjs.com/package/freestruct)
- source: [dhaupin/freestruct](https://github.com/dhaupin/freestruct)

## Where the identity sits

The three tools cannot import each other: a bundler, a Jekyll site, and a YAML workflow are three runtimes with three config formats. The identity file is the one thing all of them can read, which is why the name, the URL, the docs host, and the nav are written once - in `site.config.js` ([view the file](https://github.com/dhaupin/site-identity/blob/main/site.config.js)) here, and in the same shape in every sibling's tree.

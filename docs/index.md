---
permalink: /
layout: default
title: Site Identity docs
description: One site identity, validated once - install it, wrap your config, keep the check in your test run.
nav_order: 1
---

# Site Identity

One site identity, validated once. `defineSite()` checks the shape of a site identity, fills the obvious defaults, and returns the object - so the shell, the prerenderer and the docs builder read one contract instead of three copies.

## Install

```bash
npm install site-identity
```

## Use

```js
import { defineSite } from 'site-identity'

export default defineSite({
  name: 'acme',
  url: 'https://acme.example.com',
  docs: { host: 'https://docs.acme.example.com' },
})
```

`defineSite()` throws with every error named, so a wrong identity fails the build that imports it. If a reader loads the file another way, [validate it in a test](/site-identity/api/).

Next: the [API reference](/site-identity/api/), [how to deploy it](/site-identity/deploy/), and [how this package releases](/site-identity/release/).

The rest of the family it belongs to - the shell that stamps the site, the engine that prerenders it, and the docs layer it publishes - is on [the family page](/site-identity/family/).

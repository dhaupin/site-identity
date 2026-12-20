---
title: How to adopt
description: Install it, import it, and keep the validation in your test run. Three steps, and what each one buys.
nav_order: 6
---

## 1. Install

```bash
npm install site-identity
```

## 2. Wrap your identity

```js
import { defineSite } from 'site-identity'

export default defineSite({
  name: 'acme',
  url: 'https://acme.example.com',
  docs: { host: 'https://docs.acme.example.com' },
  nav: [
    { label: 'Home', to: '/' },
    { label: 'GitHub', href: 'https://github.com/acme/acme' },
  ],
})
```

Anything you already had keeps working: the wrapper returns the object, with the defaults filled.

## 3. Keep it checked

A config that is wrong is wrong at import time, which means it fails the build that imports it. If your tools read the file some other way, call the validator in your test run:

```js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateSite } from 'site-identity'
import site from '../site.config.js'

test('the site identity is valid', () => {
  assert.deepEqual(validateSite(site), [])
})
```

That is the whole adoption. No build step, no plugin, no runtime.

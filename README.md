# site-identity

One site identity, validated once.

A site is built by more than one tool: a shell that stamps it, a prerenderer that turns it into pages, a docs builder that serves its reference. They all need to know the same few things - the name, the URL, where the docs live, what the nav says - and by default each one is told separately. The identity is the one file they read, and `site-identity` is the package that states its contract.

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

`defineSite()` validates the shape, fills the obvious defaults, and returns the object. It is a no-op at runtime - a static site reads its identity at build time - so the import costs nothing and ships no code path a page can reach.

## What it checks

- `name` and `url` are the identity: both required, and the URL must be an http(s) origin with no trailing slash.
- `docs.host` must carry its scheme. A scheme-less host turns every internal doc link into a broken relative path, and that failure lands at deploy time, far from the typo.
- `docs.baseurl` is `""` for a root mount or `/sub` for a deploy path - never a trailing slash. Left unset it defaults to `/<slug(name)>`, so a name that slugs to nothing has to say the path itself.
- `nav` entries need a `label` and a `to` (an internal route) or an `href` (an external surface).
- `routes` entries need a `path` that starts with `/`.

Every error names its field, and all of them are reported at once.

## What it defaults

| field | default |
| --- | --- |
| `description` | `<name> - a site.` |
| `author` | `name` |
| `wordmark` | the name split at four characters |
| `maker` / `org` | the name and the site URL |
| `docs.baseurl` | `/<slug(name)>` when a `docs.host` is given |
| `docs.url` | `docs.host` + `docs.baseurl` |

A value you set is never replaced.

## API

- `defineSite(config)` - validate, default, return. Throws with every error named.
- `validateSite(config)` - the same checks, returning `string[]` instead of throwing.
- `defaultsFor(config)` - just the defaults, for a reader that owns its own merge.
- `slug(name)` - the path segment the docs default uses.

TypeScript declarations ship with the package: the four functions, `SiteConfig`, `SiteDefaults` and `DefinedSite`, with `name` and `url` required at the type level too.

## Part of the struct family

`site-identity` is one small piece of [Creadev](https://creadev.org)'s struct family - shells, engines and packs that share one identity instead of copying it. The three it sits between:

- [coreforge](https://coreforge.creadev.org) - the shell a site is stamped from; `create` asks for this identity and every later verb reads it.
- [prestruct](https://prestruct.creadev.org) - the prerender engine; its config is an adapter over the identity file.
- [freestruct](https://freestruct.creadev.org) - the docs layer; its `_config.yml` is generated from the identity by `coreforge sync`.

Start at [creadev.org](https://creadev.org), or read the docs at <https://docs.creadev.org/site-identity/>. The deploy runbook is [docs/deploy.md](./docs/deploy.md).

MIT.

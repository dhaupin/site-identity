import { test } from 'node:test'
import assert from 'node:assert/strict'
import { defineSite, validateSite, defaultsFor, slug } from '../lib/site-identity.mjs'

const base = { name: 'acme', url: 'https://acme.example.com' }

test('defineSite returns the config with the defaults filled', () => {
  const site = defineSite(base)
  assert.equal(site.name, 'acme')
  assert.equal(site.description, 'acme - a site.')
  assert.equal(site.author, 'acme')
  assert.deepEqual(site.wordmark, { accent: 'acme', rest: '' })
  assert.deepEqual(site.maker, { label: 'acme', url: 'https://acme.example.com' })
  assert.deepEqual(site.org, { name: 'acme', url: 'https://acme.example.com' })
})

test('a value the author set is never replaced by a default', () => {
  const site = defineSite({ ...base, description: 'mine', author: 'me', wordmark: { accent: 'ac', rest: 'me' } })
  assert.equal(site.description, 'mine')
  assert.equal(site.author, 'me')
  assert.deepEqual(site.wordmark, { accent: 'ac', rest: 'me' })
})

test('the input object is not mutated', () => {
  const input = { ...base }
  defineSite(input)
  assert.deepEqual(input, base)
})

test('docs defaults to a baseurl under the site slug and a url from host + baseurl', () => {
  const site = defineSite({ ...base, docs: { host: 'https://docs.acme.example.com' } })
  assert.equal(site.docs.baseurl, '/acme')
  assert.equal(site.docs.url, 'https://docs.acme.example.com/acme')
})

test('a root mount is "" and the url is the host itself', () => {
  const site = defineSite({ ...base, docs: { host: 'https://docs.acme.example.com', baseurl: '' } })
  assert.equal(site.docs.baseurl, '')
  assert.equal(site.docs.url, 'https://docs.acme.example.com')
})

test('defineSite refuses a scheme-less docs.host and names the consequence', () => {
  assert.throws(
    () => defineSite({ ...base, docs: { host: 'docs.acme.example.com' } }),
    /docs\.host: must carry a scheme/,
  )
})

test('defineSite refuses a trailing-slash baseurl', () => {
  assert.throws(
    () => defineSite({ ...base, docs: { host: 'https://docs.acme.example.com', baseurl: '/acme/' } }),
    /docs\.baseurl: must be "" for a root mount or "\/sub"/,
  )
})

test('every error is reported at once, each naming its field', () => {
  assert.throws(
    () => defineSite({ name: '', url: 'acme.example.com', nav: [{ label: '' }, { label: 'Docs' }], routes: [{ path: 'home' }] }),
    (e) => {
      assert.match(e.message, /site-identity: 5 error\(s\)/)
      for (const field of ['name:', 'url:', 'nav\\[0\\]\\.label:', 'nav\\[1\\]:', 'routes\\[0\\]\\.path:']) {
        assert.match(e.message, new RegExp(field))
      }
      return true
    },
  )
})

test('validateSite never throws and returns [] for a good config', () => {
  assert.deepEqual(validateSite(base), [])
  assert.ok(validateSite(null).length === 1)
})

test('a nav entry needs a label and a destination', () => {
  assert.match(validateSite({ ...base, nav: [{ to: '/' }] })[0], /nav\[0\]\.label/)
  assert.match(validateSite({ ...base, nav: [{ label: 'Home' }] })[0], /nav\[0\]: needs a "to"/)
})

test('slug is the default docs path segment', () => {
  assert.equal(slug('site-identity'), 'site-identity')
  assert.equal(slug('Acme Site'), 'acme-site')
})

test('defaultsFor is exposed for a reader that owns its own merge', () => {
  assert.deepEqual(defaultsFor(base), {
    description: 'acme - a site.',
    author: 'acme',
    wordmark: { accent: 'acme', rest: '' },
    maker: { label: 'acme', url: 'https://acme.example.com' },
    org: { name: 'acme', url: 'https://acme.example.com' },
  })
})

test('a name that slugs to "" cannot take the default docs path', () => {
  assert.throws(
    () => defineSite({ name: '日本語', url: 'https://acme.example.com', docs: { host: 'https://docs.acme.example.com' } }),
    /docs\.baseurl: the name slugs to ""/,
  )
  const explicit = defineSite({ name: '日本語', url: 'https://acme.example.com', docs: { host: 'https://docs.acme.example.com', baseurl: '/jp' } })
  assert.equal(explicit.docs.url, 'https://docs.acme.example.com/jp')
})

test('a trailing slash on the url is named as the thing to drop', () => {
  assert.throws(
    () => defineSite({ name: 'acme', url: 'https://acme.example.com/' }),
    /got "https:\/\/acme\.example\.com\/" \(drop the trailing slash\)/,
  )
})

test('the identity block a caller passed in is not mutated by the defaults', () => {
  const docs = { host: 'https://docs.acme.example.com' }
  defineSite({ ...base, docs })
  assert.deepEqual(docs, { host: 'https://docs.acme.example.com' })
})

test('the two manifests carry one version, and the changelog has an entry for it', async () => {
  const { readFileSync } = await import('node:fs')
  const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
  const root = read('../package.json')
  const web = read('../web/package.json')
  assert.equal(root.version, web.version, 'package.json and web/package.json must move together')
  const changelog = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8')
  assert.match(changelog, new RegExp(`^## \\[${root.version.replace(/\./g, '\\.')}\\] - \\d{4}-\\d{2}-\\d{2}$`, 'm'))
})

// The url is an origin, and every consumer joins it: prestruct bakes
// canonical/og:url, freestruct builds the sitemap, coreforge lands docs.host
// verbatim in _config.yml. A shape that carries more than an origin publishes
// the extra (credentials, most of all) or composes a link that cannot resolve.
test('a url carrying credentials, a query, a fragment or a path is refused, with the reason', () => {
  const base = { name: 'Acme', url: 'https://example.com' }
  const cases = [
    ['https://u:p@example.com', /carries credentials/],
    ['https://example.com?a=1', /carries a query/],
    ['https://example.com#top', /carries a fragment/],
    ['https://example.com/sub', /carries a path/],
  ]
  for (const [url, why] of cases) {
    const errors = validateSite({ ...base, url })
    assert.equal(errors.length, 1, `${url}: ${JSON.stringify(errors)}`)
    assert.match(errors[0], why, url)
  }
})

test('an origin with a port is still an origin, for the site and for a preview docs host', () => {
  assert.deepEqual(validateSite({ name: 'Acme', url: 'http://localhost:4000' }), [])
  assert.deepEqual(validateSite({ name: 'Acme', url: 'https://example.com', docs: { host: 'http://localhost:4000', baseurl: '' } }), [])
})

test('a docs.host with credentials is refused in the same words as the site url', () => {
  const errors = validateSite({ name: 'Acme', url: 'https://example.com', docs: { host: 'https://u:p@docs.example.com' } })
  assert.equal(errors.length, 1)
  assert.match(errors[0], /^docs\.host: .*carries credentials/)
})

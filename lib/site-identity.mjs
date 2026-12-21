/**
 * site-identity - one identity file, validated once.
 *
 * defineSite() is the package: it checks the shape of a site identity, fills
 * the fields with an obvious default, and returns the object. It is a no-op at
 * runtime by design (defineConfig's trick) - a static site reads its identity
 * at build time, so importing this costs nothing and the package ships no code
 * path a page can reach.
 *
 * The contract is deliberately small: a name, a URL, an optional docs block,
 * and the two vocabularies every reader shares (routes and nav). Brand data is
 * never here - no colors, no tokens, no repo names - so any site can use it.
 */

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const isFilled = (v) => typeof v === 'string' && v.trim() !== ''
// An origin, not a URL: scheme, host, optional port. Everything else a URL
// can carry is a published lie - credentials land verbatim in every canonical,
// og:url and sitemap entry, and a query or fragment composes into
// `${url}/page`, which cannot resolve.
const ORIGIN = /^https?:\/\/[A-Za-z0-9.-]+(?::\d{1,5})?$/
const isOrigin = (v) => typeof v === 'string' && ORIGIN.test(v)
const isHttpUrl = (v) => typeof v === 'string' && /^https?:\/\/[^\s]+$/.test(v)

// Why an http(s) string is not an origin, in the words that name the fix.
// null = it is an origin. The order matters: credentials and query/fragment
// are the dangerous shapes, so they are diagnosed before the path case.
function originReason(v) {
  if (isOrigin(v)) return null
  if (typeof v !== 'string' || !/^https?:\/\//.test(v)) return 'no scheme'
  const rest = v.replace(/^https?:\/\//, '')
  const authority = rest.split(/[/?#]/)[0]
  if (authority.includes('@')) return 'carries credentials (user:pass@) - they would be published in every canonical, og:url and sitemap entry'
  if (rest.includes('?')) return 'carries a query - consumers join it as ${url}/page, which cannot resolve'
  if (rest.includes('#')) return 'carries a fragment - consumers join it as ${url}/page, which cannot resolve'
  if (rest.includes('/')) return 'carries a path - it is an origin; a docs mount belongs in docs.baseurl'
  return 'is not an origin (scheme, host, optional port)'
}
// '' (a root mount) or /sub or /sub/path - never a trailing slash, because the
// reader prefixes it onto '/'-rooted links and '/sub//page' is not a path.
const isBaseurl = (v) => v === '' || (typeof v === 'string' && /^(\/[^/\s]+)+$/.test(v))

export const slug = (name) => String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/**
 * The defaults, in one place so a reader can see what it did not have to say.
 * `name` and `url` are the two fields with no default: they are the identity.
 */
export function defaultsFor(config) {
  const name = config.name
  const url = config.url
  const docs = isObject(config.docs) ? config.docs : null
  const baseurl = docs && docs.baseurl !== undefined ? docs.baseurl : docs && docs.host ? `/${slug(name)}` : undefined
  return {
    description: config.description !== undefined ? config.description : `${name} - a site.`,
    author: config.author !== undefined ? config.author : name,
    wordmark:
      config.wordmark !== undefined
        ? config.wordmark
        : { accent: String(name).slice(0, 4), rest: String(name).slice(4) },
    maker: config.maker !== undefined ? config.maker : { label: name, url },
    org: config.org !== undefined ? config.org : { name, url },
    ...(docs
      ? {
          docs: {
            ...docs,
            ...(baseurl !== undefined ? { baseurl } : {}),
            ...(docs.url === undefined && docs.host ? { url: `${docs.host}${baseurl ?? ''}` } : {}),
          },
        }
      : {}),
  }
}

/**
 * Every reason the config is not a site identity, as human-readable lines.
 * Empty array = valid. Never throws, so a caller can report all the errors at
 * once instead of fixing them one import at a time.
 */
export function validateSite(config) {
  const errors = []
  if (!isObject(config)) return ['config: expected an object, got ' + (Array.isArray(config) ? 'an array' : typeof config)]

  if (!isFilled(config.name)) errors.push('name: required - a non-empty string')
  if (!isOrigin(config.url)) {
    const slash = typeof config.url === 'string' && /^https?:\/\/[^\s/]+\/$/.test(config.url) ? ' (drop the trailing slash)' : ''
    const why = slash ? '' : ` - ${originReason(config.url)}`
    errors.push(`url: must be an http(s) origin like https://example.com, got ${JSON.stringify(config.url)}${slash}${why}`)
  }
  if (config.description !== undefined && !isFilled(config.description)) errors.push('description: must be a non-empty string when present')
  if (config.author !== undefined && !isFilled(config.author)) errors.push('author: must be a non-empty string when present')
  if (config.repo !== undefined && !isHttpUrl(config.repo)) errors.push(`repo: must be an http(s) URL, got ${JSON.stringify(config.repo)}`)

  if (config.docs !== undefined) {
    if (!isObject(config.docs)) {
      errors.push('docs: must be an object ({ host, baseurl, url })')
    } else {
      const { host, baseurl, url } = config.docs
      if (host !== undefined && !isOrigin(host)) {
        const why = originReason(host)
        errors.push(
          why === 'no scheme'
            ? `docs.host: must carry a scheme (https://docs.example.com), got ${JSON.stringify(host)} - a scheme-less host turns every internal doc link into a broken relative path`
            : `docs.host: must be an http(s) origin like https://docs.example.com, got ${JSON.stringify(host)} - ${why}`
        )
      }
      if (baseurl !== undefined && !isBaseurl(baseurl)) {
        errors.push(`docs.baseurl: must be "" for a root mount or "/sub" for a deploy path (no trailing slash), got ${JSON.stringify(baseurl)}`)
      }
      if (url !== undefined && !isHttpUrl(url)) {
        errors.push(`docs.url: must be an http(s) URL, got ${JSON.stringify(url)}`)
      }
      if (host === undefined && url === undefined) errors.push('docs: needs a host or a url')
      // The default baseurl is /<slug(name)>; a name with no ASCII letters or
      // digits slugs to '', which would default to '/' - the one shape the
      // reader cannot prefix onto a link.
      if (host !== undefined && baseurl === undefined && slug(config.name) === '') {
        errors.push('docs.baseurl: the name slugs to "", so the default path would be "/" - set docs.baseurl explicitly')
      }
    }
  }

  if (config.routes !== undefined) {
    if (!Array.isArray(config.routes)) errors.push('routes: must be an array')
    else
      config.routes.forEach((route, i) => {
        if (!isObject(route)) errors.push(`routes[${i}]: must be an object ({ path, meta })`)
        else if (typeof route.path !== 'string' || !route.path.startsWith('/')) {
          errors.push(`routes[${i}].path: must start with "/", got ${JSON.stringify(route.path)}`)
        }
      })
  }

  if (config.nav !== undefined) {
    if (!Array.isArray(config.nav)) errors.push('nav: must be an array')
    else
      config.nav.forEach((item, i) => {
        if (!isObject(item)) errors.push(`nav[${i}]: must be an object ({ label, to } or { label, href })`)
        else if (!isFilled(item.label)) errors.push(`nav[${i}].label: required - the text a reader sees`)
        else if (!isFilled(item.to) && !isFilled(item.href)) errors.push(`nav[${i}]: needs a "to" (an internal route) or an "href" (an external surface)`)
      })
  }

  return errors
}

/**
 * Validate, default, return. Throws with every error named (a config that is
 * wrong is wrong at import time, not three surfaces later); the input object is
 * never mutated, so a caller can keep its own copy.
 */
export function defineSite(config) {
  const errors = validateSite(config)
  if (errors.length) {
    throw new Error(`site-identity: ${errors.length} error(s):\n  - ${errors.join('\n  - ')}`)
  }
  return { ...config, ...defaultsFor(config) }
}

export default defineSite

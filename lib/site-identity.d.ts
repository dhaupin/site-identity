/**
 * site-identity - the identity contract, typed.
 *
 * These declarations mirror lib/site-identity.mjs exactly: the same four
 * exports, the same fields, the same required pair. A site's identity carries
 * brand data this package does not own, so every interface keeps an index
 * signature - an extra key passes through untouched, and only the fields the
 * package actually reads are named here.
 */

export interface SiteWordmark {
  accent: string
  rest: string
}

export interface SiteLink {
  label: string
  url: string
}

export interface SiteOrg {
  name: string
  url: string
}

export interface SiteDocs {
  /** The docs origin, with its scheme: `https://docs.example.com`. */
  host?: string
  /** `""` for a root mount, `/sub` for a deploy path. Never a trailing slash. */
  baseurl?: string
  /** Defaults to `host + baseurl`. */
  url?: string
  [key: string]: unknown
}

export interface SiteNavItem {
  /** The text a reader sees. Required. */
  label: string
  /** An internal route, e.g. `/why`. One of `to` or `href` is required. */
  to?: string
  /** An external surface, e.g. `https://github.com/acme/acme`. */
  href?: string
  /** Match the route exactly (the home link). */
  end?: boolean
  /** `site` for the header's own links, `out` for the external ones. */
  group?: string
  [key: string]: unknown
}

export interface SiteRouteMeta {
  title?: string
  description?: string
  [key: string]: unknown
}

export interface SiteRoute {
  /** Must start with `/`. */
  path: string
  priority?: string | number
  changefreq?: string
  meta?: SiteRouteMeta
  [key: string]: unknown
}

export interface SiteConfig {
  /** Required. The name the identity is for. */
  name: string
  /** Required. An http(s) origin with no trailing slash. */
  url: string
  description?: string
  author?: string
  wordmark?: SiteWordmark
  maker?: SiteLink
  org?: SiteOrg
  repo?: string
  docs?: SiteDocs
  routes?: SiteRoute[]
  nav?: SiteNavItem[]
  /** Any other brand data a site carries. Passed through untouched. */
  [key: string]: unknown
}

export interface SiteDefaults {
  description: string
  author: string
  wordmark: SiteWordmark
  maker: SiteLink
  org: SiteOrg
  docs?: SiteDocs
}

/** The identity with every default filled: what `defineSite()` returns. */
export type DefinedSite = SiteConfig & SiteDefaults

/**
 * Validate, default, return. Throws a `site-identity: N error(s):` error that
 * lists every failure when the config is invalid. The input is never mutated.
 */
export declare function defineSite(config: SiteConfig): DefinedSite

/** The same checks as `string[]`. Empty means valid. Never throws. */
export declare function validateSite(config: unknown): string[]

/** The defaults alone, for a reader that owns its own merge. */
export declare function defaultsFor(config: SiteConfig): SiteDefaults

/** Lowercase, non-alphanumerics collapsed to `-`, no leading or trailing dash. */
export declare function slug(name: string): string

export default defineSite

// Pure logic for the Pulse Docusaurus plugin: what tags to inject, and what
// domain to inject them with. No Docusaurus API in this file, so all of it is
// unit-tested.
//
// The decisions here deliberately mirror `pulse-astro/src/pulse.ts` and
// `pulse-framer/src/pulse.ts`. Two Pulse install surfaces disagreeing about
// what the tag looks like is a drift bug waiting to happen, so the URL and the
// domain grammar are copied, not re-derived. The core script loads the
// interactions script by itself when the site's settings in Pulse switch it on,
// so the plugin emits one tag only.

export const SCRIPT_URL = "https://js.ciphera.net/script.js"
/** @deprecated The plugin no longer loads this script; the core script does
 *  when the site's settings in Pulse switch it on. Kept so the public exports
 *  do not change. */
export const COMPANION_URL = "https://js.ciphera.net/script.interactions.js"

/** A registrable hostname: labels of letters, digits and hyphens, at least one
 *  dot, a letter-only TLD. Deliberately strict — the value lands inside an HTML
 *  attribute, and this shape cannot carry a quote, a space or a bracket.
 *
 *  Docusaurus escapes attribute values itself (`escape-html` in
 *  `core/lib/server/htmlTags.js`), so this is the second of two guards rather
 *  than the only one. It is kept anyway: a domain that cannot be a hostname is
 *  a typo, and a typo is a silent no-data install. */
const DOMAIN_RE =
  /^(?=.{1,253}$)(?!-)[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,63}$/

/** Lower-case, drop a scheme, path, port and trailing dot. Keeps `www.` — the
 *  Pulse site may be registered either way and the user can override it. */
export function normalizeDomain(input: string): string {
  let s = input.trim().toLowerCase()
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
  s = s.replace(/[/?#].*$/, "")
  s = s.replace(/:.*$/, "")
  s = s.replace(/\.$/, "")
  return s
}

export function isValidDomain(domain: string): boolean {
  return DOMAIN_RE.test(domain)
}

/** The hostname of Docusaurus's `url` config value, or null when it is unset or
 *  does not parse as a registrable domain. `url` is mandatory in a Docusaurus
 *  config, so this is the near-universal path — the Docusaurus equivalent of
 *  Astro's `site` and of the Framer plugin reading `getPublishInfo()`.
 *
 *  `http://localhost:3000` deliberately returns null: `localhost` has no dot
 *  and no TLD, so it fails `isValidDomain` and the caller falls back to
 *  auto-detection instead of registering a site called "localhost". */
export function hostnameFromUrl(url: string | undefined | null): string | null {
  if (!url) return null
  try {
    const host = new URL(String(url)).hostname.toLowerCase().replace(/\.$/, "")
    return isValidDomain(host) ? host : null
  } catch {
    return null
  }
}

/** Lower-case, trim, and drop ONE trailing slash. Nothing else is cut: a path,
 *  a query or a fragment stays in the value so that `isValidServer` refuses
 *  it, rather than quietly sending events somewhere the user did not write.
 *  The same grammar as `pulse-astro`'s `normalizeServer`; keep the two in step. */
export function normalizeServer(input: string): string {
  return input.trim().toLowerCase().replace(/\/$/, "")
}

/** An https origin and nothing else: `https://`, a hostname of the same
 *  grammar as `isValidDomain`, an optional port from 1 to 65535. No path, no
 *  query, no fragment, no user name, so the value cannot carry a quote, a
 *  space or a bracket into the attribute. */
export function isValidServer(server: string): boolean {
  const m = /^https:\/\/([^/?#:@\s]+)(?::([0-9]+))?$/.exec(server)
  if (!m || m[1] === undefined || !isValidDomain(m[1])) return false
  if (m[2] === undefined) return true
  return /^[1-9][0-9]{0,4}$/.test(m[2]) && Number(m[2]) <= 65535
}

/** The `server` option as an origin, or null for Pulse Cloud. Unset and empty
 *  both mean Pulse Cloud. Anything else that is not an https origin THROWS: a
 *  mistyped server is a build error, never a silent fall back to Pulse Cloud,
 *  which would send a self-hosted site's visits to a service its owner chose
 *  not to use. */
export function resolveServer(server: string | undefined | null): string | null {
  if (server === undefined || server === null) return null
  const s = normalizeServer(String(server))
  if (s === "") return null
  if (!isValidServer(s)) {
    throw new Error(
      `[pulse-docusaurus] "${String(server)}" is not a valid server address. Enter your server's https address with no path, such as server: "https://analytics.example.com".`,
    )
  }
  return s
}

export interface PulseOptions {
  /** The domain the site is registered under in Pulse. Defaults to the
   *  hostname of Docusaurus's `url` config. If neither is available the tag is
   *  injected without `data-domain` and the tracker falls back to the browser's
   *  own hostname — which is correct for a single-domain site. */
  domain?: string
  /** Self-hosted server. Leave this empty to use Pulse Cloud. If you run Pulse
   *  Community Edition, enter your server's address, such as
   *  https://analytics.example.com. */
  server?: string
  /** @deprecated Ignored since 1.1.0. Switch clicks, copies and form submits
   *  in your site's settings in Pulse (Settings > General). */
  companion?: boolean
  /** Route events through your own proxy origin. The tracker appends its own
   *  path, so this is a bare origin (`https://example.com`), not a full URL. */
  api?: string
  /** Inject during `docusaurus start` as well. Off by default: the tracker has
   *  no localhost guard, so a dev server would send real pageviews at
   *  production. */
  injectInDev?: boolean
}

export type DomainSource = "option" | "url" | "browser"

export interface Resolution {
  domain: string | null
  source: DomainSource
}

/** Resolve the domain, saying WHERE it came from so the caller can log it.
 *  Never throws for a missing domain — a null domain is a working install that
 *  auto-detects — but an explicitly supplied domain that cannot be a hostname
 *  is a typo, and that does throw rather than silently auto-detect something
 *  the user did not ask for. */
export function resolveDomain(
  options: PulseOptions,
  siteUrl: string | undefined | null,
): Resolution {
  if (options.domain !== undefined) {
    const d = normalizeDomain(options.domain)
    if (!isValidDomain(d)) {
      throw new Error(
        `[pulse-docusaurus] "${options.domain}" is not a valid domain. Pass the hostname your site is registered under in Pulse, e.g. domain: "example.com".`,
      )
    }
    return { domain: d, source: "option" }
  }
  const fromUrl = hostnameFromUrl(siteUrl)
  if (fromUrl) return { domain: fromUrl, source: "url" }
  return { domain: null, source: "browser" }
}

/** The shape Docusaurus's `injectHtmlTags` accepts, declared here so this file
 *  stays free of Docusaurus imports. `src/index.ts` asserts at compile time
 *  that it is assignable to Docusaurus's own `HtmlTagObject`, so a drift in
 *  their type reddens the build rather than shipping. */
export interface HtmlTagObject {
  tagName: string
  attributes: Record<string, string | boolean>
}

/** Exactly the tag Pulse's install panel emits, as tag objects.
 *
 *  🔑 This is the one surface in the queue that can emit the LITERAL tag.
 *  Astro's `injectScript` takes JavaScript source and GTM's sandboxed
 *  `injectScript(url, …)` has no attribute parameter, so both have to build the
 *  element at runtime or configure through `window.pulseConfig`. Docusaurus
 *  serialises `{tagName, attributes}` straight into the HTML, honouring
 *  arbitrary `data-*` keys, so view-source here shows the real tag and there is
 *  no inline script — which means no CSP nonce and no `unsafe-inline`.
 *
 *  Attribute ORDER is the canonical install order (`defer`, `data-domain`,
 *  `data-api`, `src`) because Docusaurus serialises `Object.keys` in insertion
 *  order, and a tag a user can diff against the docs is worth the care.
 *
 *  No `preconnect` hints, deliberately — `@docusaurus/plugin-google-gtag` emits
 *  two, but Framer, Astro and GTM emit none, and one surface quietly performing
 *  differently from the others is exactly the drift this file exists to stop.
 *
 *  With a self-hosted `server`, `src` is `<server>/script.js` and `data-api`
 *  is the server, unless `api` is also set, which still decides where events
 *  go. Without a server, the object is exactly the 1.1.0 one, so the built tag
 *  does not move by a byte. */
export function buildHeadTags(
  domain: string | null,
  options: PulseOptions = {},
): HtmlTagObject[] {
  if (domain !== null && !isValidDomain(domain)) {
    throw new Error(`[pulse-docusaurus] refusing to inject an invalid domain: ${domain}`)
  }
  // Throws on a server that is not an https origin.
  const server = resolveServer(options.server)

  const attributes: Record<string, string | boolean> = { defer: true }
  if (domain !== null) attributes["data-domain"] = domain
  if (options.api) attributes["data-api"] = String(options.api).replace(/\/+$/, "")
  else if (server !== null) attributes["data-api"] = server
  attributes["src"] = server === null ? SCRIPT_URL : `${server}/script.js`

  return [{ tagName: "script", attributes }]
}

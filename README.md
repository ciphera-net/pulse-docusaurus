# Pulse Analytics for Docusaurus

This plugin adds privacy-first analytics to a Docusaurus site. Pulse Analytics
sets no cookies and never stores IP addresses, and the script the plugin adds
to your pages is about 3 KB.

[Pulse Analytics](https://pulse.ciphera.net) is built by [Ciphera](https://ciphera.net), a
company in Belgium, and hosted in Switzerland.

## Install

```bash
npm install @ciphera-net/pulse-docusaurus
```

```js
// docusaurus.config.js
module.exports = {
  url: 'https://example.com',
  plugins: [
    '@ciphera-net/pulse-docusaurus',
  ],
}
```

That is the whole setup. The domain comes from your site's `url` config, which
Docusaurus already requires you to set, so there is nothing else to configure.

To pass options, use the array form:

```js
plugins: [
  ['@ciphera-net/pulse-docusaurus', { domain: 'example.com' }],
],
```

You need a Pulse Analytics account with a site registered for the same domain.
The free plan is enough to start.

## Options

| Option | Default | What it does |
|---|---|---|
| `domain` | from `url` | The domain your site is registered under in Pulse Analytics. Pass this when `url` is not the domain you track, for example on a preview deployment. |
| `server` | none | Self-hosted server. Leave this empty to use Pulse Cloud. If you run Pulse Community Edition, enter your server's address, such as https://analytics.example.com. |
| `api` | none | Route events through your own proxy origin. Enter the origin only (`https://example.com`), without a path, because the tracker appends its own path. |
| `injectInDev` | `false` | Inject during `docusaurus start` too. It is off by default (see below). |

## Pulse Community Edition

If you run Pulse Community Edition on your own server, set `server` to its
address:

```js
plugins: [
  ['@ciphera-net/pulse-docusaurus', { server: 'https://analytics.example.com' }],
],
```

Your built HTML then carries this tag:

```html
<script defer="defer" data-domain="example.com" data-api="https://analytics.example.com" src="https://analytics.example.com/script.js"></script>
```

The script loads from your server, and the tracker sends events to it.
Without `server`, nothing changes and your site uses Pulse Cloud. The address
must start with `https://` and have no path; a trailing slash is fine. An
address that does not fit fails the build with an error that says so. If you
also set `api`, events go to that address instead. A strict
Content-Security-Policy then needs your server's address in `script-src` and
`connect-src`, in place of the two Pulse Cloud addresses below.

## Three things worth knowing

**It does not run in `docusaurus start`.** The tracker has no localhost guard,
so a dev server would send real pageviews at your production dashboard. The
plugin disables itself outside a production build, exactly as Docusaurus's own
`@docusaurus/plugin-google-gtag` does. Set `injectInDev: true` if you want it.

**View-source shows the real tag, and there is no inline script.** Not every
Pulse integration can do this. The Astro one and the Google Tag Manager template
both have to build the element at runtime, because neither platform's injection
API can carry attributes. Docusaurus's `injectHtmlTags` serialises attributes
directly, so your built HTML contains this tag:

```html
<script defer="defer" data-domain="example.com" src="https://js.ciphera.net/script.js"></script>
```

It is the same tag you would paste by hand. (The plugin emits a bare `defer`;
Docusaurus's HTML minifier re-serialises every boolean attribute into its
`name="name"` form, which it also does to Docusaurus's own script tags. The two
are identical in HTML5, where any value means true. Build with
`SKIP_HTML_MINIFICATION=true` and you will see the bare form.)

**A strict Content-Security-Policy needs neither `unsafe-inline` nor a nonce for
this plugin.** It needs only `script-src https://js.ciphera.net` and
`connect-src https://pulse-api.ciphera.net`.

## What your site's settings in Pulse decide

Scroll depth, outbound links, file downloads, and clicks, copies and form submits
are each switched on or off in your site's settings in Pulse (Settings → General).
The tag stays the same, so there is nothing to change here. The old `companion`
option has been ignored since 1.1.0 and logs one line when it is set.

## A mistyped domain fails the build

`domain: "exmaple .com"` throws at build time instead of quietly falling back to
auto-detection. A typo there is an install that reports no data and looks fine,
which is the worst outcome an analytics plugin can produce, so it is worth a red
build.

If you set neither `domain` nor `url`, the plugin warns and lets the tracker
auto-detect the browser's hostname. That is correct for a single-domain site and
wrong for a site served on several.

## What Pulse Analytics measures

Pulse Analytics measures pageviews, referrers, countries, devices, time on page and scroll depth, plus goals, funnels and campaigns.
It sets no cookies and never stores IP addresses.
Visitors whose browser sends Do Not Track or Global Privacy Control are not counted, so if you test in Brave or Firefox and see nothing, the tracker is behaving correctly.
Safari is the easiest browser to verify an install in.

## Compatibility

`peerDependencies` claims only what has been measured. Each release is verified
by building a real Docusaurus site and reading the tag back out of the emitted
HTML (`node scripts/verify-build.mjs 3.10.2 3.0.1`). See `RELEASING.md` for the
table.

## Licence

Copyright 2026 Ciphera BV. Licensed under the Apache License, Version 2.0.
The `LICENSE` file is the licence text verbatim, so the copyright line lives here.

This package has **zero runtime dependencies**, and CI asserts it.

Docusaurus is a trademark of Meta Platforms, Inc.; this is an independent plugin
and is not affiliated with or endorsed by Meta or the Docusaurus project.

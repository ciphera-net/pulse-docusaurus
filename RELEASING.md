# Releasing @ciphera-net/pulse-docusaurus

Two things are separate here and worth keeping separate in your head:

1. **The package.** npm-only and ungated — no account beyond npm, no review, no
   fee. Publishing makes the plugin installable, and **nothing gates it**.
2. **The listings.** There are **three**, each with a different gate and a
   different maintainer, and none of them blocks the package being usable. See
   the follow-up tracker immediately below, then "Listings".

🔑 **A listing is never a release gate.** Publish, then list.

## 📍 Follow-up tracker — where this plugin is listed, and how to chase it

State re-measured **12-11-2026 15:40 UTC** (first captured 15-09-2026 21:3x UTC). All
three PRs are settled: two merged, and the official list's PR was closed because
docusaurus.io no longer lists third-party plugins (row 5). Nothing waits on anyone.
The command still reports all three (**run verbatim and confirmed working**, not
written from memory):

```bash
for s in facebook/docusaurus:12450 DocusaurusCommunity/website:70 webbertakken/awesome-docusaurus:11; do
  gh pr view "${s##*:}" --repo "${s%%:*}" \
    --json number,state,mergeable,mergeStateStatus,reviewDecision,labels \
    -q '"'"${s%%:*}"'#\(.number): \(.state) \(.mergeable)/\(.mergeStateStatus) review=\(.reviewDecision // "none") labels=\([.labels[].name]|join(",") // "none")"'
done
```

| # | Where | Opened | State at capture | Done looks like | If it stalls |
|---|---|---|---|---|---|
| 1 | **npmjs** | — | ✅ `1.0.0` live, install-tested | n/a | n/a |
| 2 | **GitHub Packages** | — | ✅ `1.0.0` live | n/a | n/a |
| 3 | **npm keyword index** | — | ✅ present in all 114 results for `keywords:docusaurus-plugin` | n/a | ⚠️ a plain **name** search does not surface it and never will while downloads are low — query the index **by keyword**, not by name |
| 4 | [`DocusaurusCommunity/website#70`](https://github.com/DocusaurusCommunity/website/pull/70) | 21:11 | ✅ **MERGED 16-09-2026** (13:47 UTC). The entry is live at `docusaurus.community/plugindirectory`, and `DocusaurusCommunity/website#82` (merged 02-11-2026) updated its description | merged; entry appears at `docusaurus.community/plugindirectory` | n/a |
| 5 | [`facebook/docusaurus#12450`](https://github.com/facebook/docusaurus/pull/12450) | 21:35 | ❌ **CLOSED unmerged 12-11-2026.** docusaurus.io no longer lists third-party plugins, themes or libraries: their `#12949` moved every listed project into the GitHub Discussions category "Plugins, Themes, Presets and Libs" of `meta/docusaurus`. The CLA had cleared on 15-09 | a discussion of our own in that category: done, [`meta/docusaurus` discussion #13004](https://github.com/meta/docusaurus/discussions/13004) (12-11-2026) | n/a. Keep the discussion current when the plugin changes |
| 6 | [`webbertakken/awesome-docusaurus#11`](https://github.com/webbertakken/awesome-docusaurus/pull/11) | 21:35 | ✅ **MERGED 06-10-2026** | merged into `readme.md` → Tracking | n/a |

### Open questions, not just open PRs

- ✅ **Answered 15-09-2026 (23:08 UTC): the CLA bot accepted the signature.** It
  posted, verbatim: *"Thank you for signing our Contributor License Agreement. We
  can now accept your code for this (and any) Meta Open Source project."* No
  corporate form and no email to `cla@meta.com` were needed. The original question
  stays below, because its warning applies again on the next Meta PR.
- **Meta CLA: individual or corporate?** The bot says, verbatim: *"If you are
  contributing on behalf of someone else (eg your employer), the individual CLA
  may not be sufficient and your employer may need to sign the corporate CLA."*
  This contribution **is** Ciphera BV's work — org-owned repo, Apache-2.0 ©
  Ciphera BV. The owner signed on 15-09; **if it was the individual form, confirm
  with `cla@meta.com` that it covers this.** Left open deliberately: it is a legal
  question, not a technical one.

### Decided, so it is not re-opened

- **Author is `uz1mani` and the forks are personal.** A GitHub organisation
  **cannot author a pull request** — the author is always a user account, so
  `ciphera-net` was never available for that line. The *fork* could have been
  org-owned (`gh repo fork --org ciphera-net`); the owner considered it and
  ratified personal forks on 15-09. Do not redo them.

### 🔴 What is NOT done, and it is ours rather than theirs

The plugin is published and listed everywhere external. **Our own product does
not mention it.** See the strategy doc §12, "The registry does not model
plugins": `lib/integrations.tsx` has an `installMethod` field and
`app/integrations/[slug]/page.tsx` maps `plugin → "Official plugin"`, and **no
integration sets it** — so Framer, Astro and Docusaurus all render as plain
script-tag installs, and `docs.ciphera.net/pulse/framework-guides` mentions
Docusaurus zero times.

⚠️ **Do not verify that by grepping the live pages for "official plugin".** It
matches the `verified` status blurb on every entry
("…script tag or official plugin"), which is a false positive that initially made
this look like a Docusaurus-only gap. **The structured field is the signal.**

## Verified against a real build

`peerDependencies` claims what has been measured. The check is
`node scripts/verify-build.mjs <version> [...]`, which packs the plugin, builds a
real Docusaurus site against each version and reads the tag back out of
`build/index.html`.

Measured 15-09-2026, Node 24.13.0, 30 assertions, all passing:

| Docusaurus | fixture builds | tag in emitted HTML |
|---|---|---|
| 3.10.2 (latest) | ok | yes — domain, `data-api`, companion, and the two absence checks |
| 3.7.0 | ok¹ | yes |
| 3.4.0 | ok¹ | yes |
| 3.1.1 | ok¹ | yes |
| 3.0.1 (earliest 3.x) | ok¹ | yes |

Re-measured 10-12-2026 for 1.2.0 (Node 24.13.0) on 3.10.2 and 3.0.1, **17
assertions per version, all passing**, with three new cases: an empty `server`
(its built tag is compared with the no-server case's tag as a string), a
self-hosted `server` (the tag names the server for `src` and `data-api`, and no
Pulse Cloud host appears on the page), and a `server` with a path (the build
fails with the error message).

So `peerDependencies` claims **`^3.0.0`** — the whole 3.x line, measured end to
end. It does **not** claim `^4.0.0`: Docusaurus 4 exists only as a `canary` tag,
and a compatibility claim against an unreleased version is exactly the kind of
assumption this table exists to replace. Widen it when 4.0.0 ships, by running
this script against it.

¹ 🔴 **Docusaurus before 3.10 cannot be freshly installed and built today**
without pinning webpack, and this has nothing to do with this plugin. Those
versions declare `webpack: ^5.88.1` and ship `webpackbar@6.0.1`; npm resolves
webpack 5.111+, whose tightened `ProgressPlugin` schema rejects the options
webpackbar passes, and the build dies before any plugin runs
(`Invalid options object. Progress Plugin … must NOT have additional
properties`). **Proven to be unrelated to us**: the same version built with *no
Pulse plugin at all* failed identically, and pinning `webpack: 5.97.1` made that
control build pass. `verify-build.mjs` applies the pin automatically below 3.10.
Without it the run reports failures against a plugin that is entirely correct —
which is worth remembering the next time a fixture reddens: **prove the failure
is yours with a control before you go looking in your own code.**

🔴 **Assert against the SHIPPED bytes.** The plugin hands Docusaurus
`{defer: true}` and `@docusaurus/core`'s serialiser writes a bare `defer` — but
Docusaurus then pipes the page through an HTML minifier (`@swc/html` by default
since 3.10) which parses and re-serialises it, so what actually ships is
`defer="defer"`. It does the same to Docusaurus's own `/assets/js/main.*` tags,
and the two forms are identical in HTML5 where any value means true.

The first version of `verify-build.mjs` asserted the pre-minification form and
reported four failures against a plugin that was completely correct. Build with
`SKIP_HTML_MINIFICATION=true` to see the unminified form. **The artefact you
assert against must be the one that ships, not the one your code emits** — the
same mistake, in a different costume, as diffing against a spec instead of
against a file the store has already accepted.

⚠️ The unit tests in `src/pulse.test.ts` contain a transcription of Docusaurus's
serialiser so that attribute order and boolean-vs-string attributes are visible.
That is a copy of their algorithm and proves our expectation of it, **not** their
behaviour. Only `verify-build.mjs` can fail when Docusaurus changes.

## 🔴 Publish to BOTH registries

npm routes a registry per **scope**, never per package, and every Ciphera
machine's `~/.npmrc` maps `@ciphera-net` to GitHub Packages because Facet and
friends are private and live there. A public `@ciphera-net` package that exists
only on npmjs is **uninstallable from any estate machine**, and the error reads
`No matching version found` — like a wrong version rather than a wrong registry.

⚠️ A bare `npm publish` therefore goes to the WRONG registry. Always pass
`--registry` and an explicit `--userconfig`.

```bash
# 1. public npmjs
umask 077; NPMRC=$(mktemp)
printf '//registry.npmjs.org/:_authToken=%s\n@ciphera-net:registry=https://registry.npmjs.org/\n' "$CIPHERA_SCOPE_NPMJS_TOKEN" > "$NPMRC"
npm publish --registry=https://registry.npmjs.org --access public --userconfig "$NPMRC"

# 2. GitHub Packages — so the estate can install it
printf '//npm.pkg.github.com/:_authToken=%s\n@ciphera-net:registry=https://npm.pkg.github.com/\n' "$GITHUB_PACKAGES_WRITE_TOKEN" > "$NPMRC"
npm publish --registry=https://npm.pkg.github.com --userconfig "$NPMRC"

rm -f "$NPMRC"
```

Never put a token on a command line; write it to a `umask 077` file and delete it.

Pack once and publish that same file to both registries (`npm pack`, then `npm publish ./<file>.tgz` with each
`--registry`), so both serve identical bytes. The GitHub Packages half needs `.env` `GITHUB_PACKAGES_WRITE_TOKEN`
(classic, `write:packages` only, expires 2027-11-08 23:00 UTC).

### Publish state, 02-11-2026

| Registry | State |
|---|---|
| **GitHub Packages** | 🟢 in sync with npmjs since 09-11-2026: `1.0.1` was published from the npmjs tarball once `.env` had a classic `write:packages` token (`GITHUB_PACKAGES_WRITE_TOKEN`); readable immediately, no propagation lag |
| **npmjs** | 🟢 `1.0.1` (02-11-2026) |

🔴 **Use `CIPHERA_SCOPE_NPMJS_TOKEN` from the workspace `.env`, not
`NPMJS_TOKEN`.** The `.env` holds three npm tokens; only that one can write
under the `@ciphera-net` scope. On 16-09 the others authenticated fine —
`npm whoami` returned `uz1mani` for all of them — so **authenticating proves
nothing**; on 02-11-2026 `NPMJS_TOKEN` answered 401 to `npm whoami` and to the
test below. The one-request test that separates them:

```bash
curl -s -o /dev/null -w '%{http_code}\n' -H "Authorization: Bearer $TOKEN" \
  https://registry.npmjs.org/-/org/ciphera-net/user
```

**200** (returning `{"uz1mani":"owner"}`) is the working token; **401** or **403** is not.
A publish with the wrong one fails as `404 … could not be found or you do not
have permission`, which reads like a missing package rather than a wrong
credential, and cost an hour of diagnosing the wrong thing.

### 🔑 Two npm 404s that point in opposite directions

- A 404 **from** the publish call (`npm publish` exits non-zero) is a
  **credential** problem — almost certainly the wrong token, see above.
- A 404 **after** a successful publish (`npm publish` exits 0) is
  **propagation**, and means nothing. See below.

The status code is identical. What separates them is the exit code.

### ⏳ npmjs takes about four minutes to become readable

A successful publish prints `+ @ciphera-net/pulse-docusaurus@1.0.0` and exits 0
**before the packument is fetchable**. Measured on `pulse-astro`, 15-09-2026: 404
for 220 seconds, 200 at t+240s, and an *authenticated* read 404s identically, so
it is not a public-CDN artefact. **An early 404 is not a failed publish.**

### 🔴 A granular token cannot unpublish

`npm unpublish` returns `403 Forbidden … Granular access tokens that bypass
two-factor authentication may not perform this action`. `npm deprecate` works
with the same token. Deleting needs 2FA — the website, or a classic token. Same
shape on GitHub Packages, which wants `delete:packages`; the estate's
`NODE_AUTH_TOKEN` carries only `write:packages`.

## Listings

**Owner decision, 15-09-2026: take BOTH — community directory first, Meta CLA
separately.**

### 1. `docusaurus.community` — 🟢 LIVE since 16-09-2026 (PR #70)

Community-run (not Meta), CLA-free.

🔁 **The submission mechanism CHANGED, and the earlier note here was already
stale when it was written.** It said to comment on GitHub Discussion #3 at
`homotechsual/docusaurus.community`. Measured 15-09-2026:

- The canonical repo is **`DocusaurusCommunity/website`** (`homotechsual/…`
  redirects there).
- The per-plugin YAML refactor **has landed**. Each entry is now one file in
  **`data/plugins/<author>.<plugin-short-name>.yaml`**, and the directory is
  powered by `@homotechsual/docusaurus-plugin-showcase`.
- The contributing guide is `contributing/plugins.mdx`, rendered at
  `docusaurus.community/contributing/plugins`.

🔑 **The caveat that caught this was already in this file** — "the directory is
being refactored towards per-plugin YAML self-submission; if that has landed by
the time you read this, check the repo before commenting". It cost one API call
to check and would have cost a wrong-format comment not to. **Write the caveat
when you learn the fact, not after it bites.**

#### Our entry

`data/plugins/ciphera-net.pulse-analytics.yaml`:

```yaml
# yaml-language-server: $schema=https://docusaurus.community/schema/plugin/1.0.0.json
id: ciphera-net.pulse-analytics
name: Pulse Analytics
description: Adds privacy-first Pulse Analytics to your Docusaurus site. No cookies, no IP addresses stored, under 3 KB.
preview: null
website: https://pulse.ciphera.net
source: https://github.com/ciphera-net/pulse-docusaurus
author: ciphera-net
tags:
  - analytics
  - integration
minimumVersion: 3.0.0
status: maintained
npmPackages:
  - "@ciphera-net/pulse-docusaurus"
```

Derived from **three** accepted entries that agree on the shape
(`addono.goatcounter`, `dipakparmar.umami`, `branchup.simple-analytics`) rather
than from the docs alone, and then **validated against their published JSON
schema** before submission:

```bash
curl -s https://docusaurus.community/schema/plugin/1.0.0.json -o schema.json
python3 -c "import yaml,json,jsonschema; jsonschema.validate(yaml.safe_load(open('entry.yaml')), json.load(open('schema.json')))"
```

⚠️ **`minimumVersion` is `3.0.0`, not `3.10.2`.** It is the floor the
compatibility table measured. Putting the newest version tested there would
understate the range for no reason.

🔑 **`id` must be unique** — checked against all 82 existing entries before
submitting, along with the filename.

#### Two submission routes; we took the second, deliberately

- **Option A, which the guide calls "recommended":** open an issue from the
  `add-plugin.yml` form and a bot generates the YAML and a draft PR.
- **Option B, manual:** fork, add the file, open a PR. **This is what was
  done.** A hand-built issue body would have been a guess at the bot's parser,
  with a malformed draft PR for a maintainer to clean up as the failure mode.
  A YAML file can be validated against the published schema *before* it is ever
  submitted, and their CI validates it again. Prefer the route you can check.

**Status:** `DocusaurusCommunity/website` **PR #70**, one file, mergeable,
`reviewDecision: REVIEW_REQUIRED`. Their CI: **`Comment` passed**, `Deploy`
skipped. There is no published review SLA.

⚠️ **The skipped Deploy and the bot's warning are NOT ours to fix — measured,
not assumed.** The bot comments: *"This repository is a forked repository. For
security reasons, deployments from forked repositories are not automatic. To
request a deployment, add the '🚀request-deploy' label… (Only some members can
add labels)."*

Two facts settle whether that needs action:

| Check | Result |
|---|---|
| Our permission on `DocusaurusCommunity/website` | `{"admin":false,"maintain":false,"pull":true,"push":false,"triage":false}` — **pull only**, so the label is literally unappliable by us |
| `mergeStateStatus` vs check rollup | **`BLOCKED`** while the rollup is **`SUCCESS`** |

🔑 **A skipped check does not fail a rollup**, so `BLOCKED` is the
`REVIEW_REQUIRED` rule, **not** the deploy label. The preview deployment is a
convenience a maintainer can trigger before merging; a maintainer approving
clears the block either way. **Nothing to do but wait.**

🔑 **Same shape as the Vercel `Authorization required to deploy` failure on
`nuxt/scripts#899`** (§11a.4 of the strategy doc): a red or skipped check on a
fork PR is very often the upstream's own fork policy rather than a defect in the
contribution. **Read which check failed and why before touching the branch** —
pushing "fixes" at an upstream deployment gate is wasted work that also muddies
the diff a reviewer sees.

### 2. The official list — costs a Meta CLA

A PR to `facebook/docusaurus` editing `website/community/2-resources.mdx`. The
CLA bot blocks the merge until a CLA is signed at `code.facebook.com/cla`. No
review SLA is published. This is a deliberate, owner-approved exception to the
sovereignty rule (no new US companies in the critical path) on the grounds that
it is a documentation table row and grants nothing operational.

🔁 **Closed 12-11-2026.** docusaurus.io stopped listing third-party projects, and
the PR was closed unmerged (tracker row 5). The plugin is presented instead in its
own discussion, [`meta/docusaurus` #13004](https://github.com/meta/docusaurus/discussions/13004),
in the "Plugins, Themes, Presets and Libs" category.

🔑 **The plugin ships and is installable without either listing.** Neither is a
release gate — do not hold a publish on a directory.

## No platform logo on any listing card

`opensource.fb.com/legal/trademark/` excludes the logo from even the narrowest
nominative use: *"the name may be used, but not the stylized wording or the
logo"*, with a catch-all that everything else needs written permission. The
listing card for this integration is therefore `svg: null` in
`pulse-framer/listing/platforms.mjs` — Pulse mark alone, Docusaurus named in
text. This is the rule for every platform in the queue, not a Docusaurus quirk:
**a platform logo goes on a Pulse card only when that platform's policy permits
it in words, and silence reads as no.**

The README carries an independence disclaimer naming Meta. Keep it there.

## Release steps

1. Bump `version` in `package.json`.
2. Merge to `main`. `.woodpecker/test.yml` runs on the PR **and** on the push:
   typecheck, tests, a test-count floor, build, a zero-runtime-dependency
   assertion, a CommonJS-entrypoint assertion and a tarball-contents assertion.
3. `node scripts/verify-build.mjs 3.10.2 …` and update the table above. Widening
   the peer range means running this again, not editing the string.
4. Tag: `git tag -a vX.Y.Z -m "Release X.Y.Z" && git push origin vX.Y.Z`.
5. `npm pack --dry-run` — LICENSE, README, `lib/` and `package.json`, nothing
   else. `prepack` rebuilds `lib/`, which is gitignored, so a fresh clone cannot
   ship an empty package.
6. Publish to both registries (above).
7. Confirm with `npm view @ciphera-net/pulse-docusaurus version` against **each**
   registry explicitly. A single `npm view` answers from whichever registry the
   scope happens to be mapped to and will happily report the other one's version.
8. First release only: post the docusaurus.community comment, and open the
   `facebook/docusaurus` PR once the CLA is signed.

## A CI release pipeline is deliberately NOT here

A `publish.yml` referencing a secret that does not exist would **halt the whole
pipeline, `test` included** — a missing secret is a pipeline-level error in
Woodpecker, not a step-level one, and zero steps run. Add `npmjs_token` to this
repo in Woodpecker first, then copy `Tessera/tessera-ts/.woodpecker/publish.yml`,
which is the worked example: a step per registry, `test -n "$NODE_AUTH_TOKEN"`
guards that fail loudly when a secret is not injected, and an idempotent publish
that tolerates a re-tag. Release by **tagging**, not by a manual trigger.

# labs/TASKS.md - the rolling work log

One file, appended per landing or session, newest last, with receipts: the files that moved, the gates that ran, and the numbers they printed. The house law this file serves: **the log is the memory** - the next agent should never have to guess what happened. Conventions live in [../AGENTS.md](../AGENTS.md); versioned package changes also get a [CHANGELOG.md](../CHANGELOG.md) entry in the same commit, and every release gets a post in [../docs/discussions/](../docs/discussions/).

## Task keys

New work carries a key: `T<number>-<LANE>-<nonce>` - three or more digits, an uppercase lane, five Crockford Base32 characters (`I`, `L`, `O`, `U` excluded). This repo's lanes are `SI` (the site), `PKG` (the package), `DOCS`, `REL` (release) and `OPS` (CI and deploy). The tool is [../scripts/task_ids.py](../scripts/task_ids.py), transcribed from coreforge with the grammar unchanged:

```bash
npm run task:id      # python3 scripts/task_ids.py next --lane SI
npm run lint:tasks   # python3 scripts/task_ids.py check
```

`next` scans this file, `labs/reports/`, `labs/data/` and open pull requests, so it wants GitHub auth; `--offline` is the explicit local-only escape hatch. `check` runs in `test.yml` and fails on a duplicate full key, a duplicate base with a different nonce, a key from `T255` without a nonce, a key from `T249` without a lane, or an artifact with no mention here.

The main thread allocates; a worker never guesses. The branch slug, the commit subject, the PR title and the receipt filename all carry the key.

## Open asks (carry forward until landed)

- The npm trusted publisher for `publish.yml` (one click on npmjs.com) before the 1.0.0 tag can publish.

---

## T001-SI-X4EBK 2026-12-20 - the rename, the first publish, and both surfaces

The package is `site-identity` and it is on npm; the landing and the docs are live. What the session learned, in the order it learned it:

- **A "free" name is not a publishable one.** `npm view site.config` 404s, but npm's typosquat guard normalizes `site.config` to the taken `siteconfig` (1.1.0, nadesh), and the same holds for `site-config` and `site_config`. `site-identity` was the first spelling that survived the guard. The package name and the identity filename are now two different things on purpose: the file is still `site.config.js`, because that name is the shell's contract.
- **The rename is not just strings.** `lib/site.config.mjs` -> `lib/site-identity.mjs`, `tests/site.config.test.mjs` -> `tests/site-identity.test.mjs`, the identity (name, wordmark, url, docs, keywords), the README/docs prose, and `web/ssr.config.js` restored to the shell render. The GitHub repo was renamed by hand (the token cannot rename or create repos) and the remote and local tree followed.
- **A path-mounted docs site finds what a subdomain hides.** `docs.host` + `docs.baseurl` (`/site-identity`) is the family convention, and it turned five root-relative links in the shell's own docs pages into `DOCS LINKS` failures. Fixed here, filed as coreforge#309 with the `relative_url` fix the shell should ship.
- **A stale deploy is a 200 with the wrong bytes.** The newest `main` docs run had been cancelled by the concurrency group, so the live site was the pre-baseurl build: the page loaded, the stylesheet 404'd. Re-running the lane fixed it; the lesson is to read the run list, not the page.
- **The OG card carries brand data too.** `web/scripts/og-image.mjs` hardcoded `site.config` as the card's package label, and the committed PNG predated the rename. The label reads the repo's own `package.json` now and the card is regenerated.

Receipts: published `site-identity@0.9.0` (4 files, 11,060 bytes, zero dependencies) and verified by installing from the registry, not the local tarball; `npm test` 12/12; `coreforge check` 0; `doctor` 0 fail; `sync --check` current; landing 8/8 pages on Cloudflare Pages at https://site-identity.creadev.org (canonical and `og:url` on the custom domain, CSP from `_headers`, 404 prerendered); docs at https://docs.creadev.org/site-identity/; tag `v0.9.0` + GitHub release cut from `coreforge release-notes 0.9.0`.

## T256-SI-D6BQ5 2026-12-20 - the docs pass: one family page, one deploy page, one post

The tree now documents itself instead of the shell it was stamped from:

- **The family page exists on both halves.** `web/src/shared/family.md` renders on the landing at `/family` and is projected into `docs/family.md` by `sync`, which is the rule for any page that appears in both places. It is where coreforge, prestruct and freestruct are linked, with what each one does with the identity.
- **DEPLOY.md became `docs/deploy.md`.** The runbook describes the docs it is published beside, so it ships with them (permalink `/deploy/`). The root file is gone rather than duplicated - two copies drift, and nothing notices.
- **The shell's own pages left the docs.** `connectors`, `release-lanes`, `shell-cli` and `theme` document coreforge's internals; a reader of this package wants the contract, the API, the deploy and the release. `nav.yml` names the real pages.
- **The first release post is written against the published artifact.** `docs/discussions/announcing-0.9.0.md` cites 4 files, 11 kB and four exports - the numbers `npm view` prints, not the dev tree's.
- **The prose gate caught the family page.** `SHIPPED: FAIL (poststruct refused the baked tree)` on one line: a source filename used as link text. `poststruct` wants it in code or gone, which is the gate doing its job on the first draft rather than on a reader.

Receipts: `npm run build --prefix web` -> `8/8 pages rendered`; `coreforge check` 0 (all gates PASS); `sync --check` current; `npm test` 12/12.

## T257-SI-B63DW 2026-12-20 - the 1.0.0 cut: declarations, and the tag as the release

The contract did not move; what a reader can lean on did.

- **The declarations were proved against a packed install, not the working tree.** `npm pack`, install the tarball into an empty project, then `tsc --noEmit --strict --module nodenext --moduleResolution nodenext` over a consumer that uses all four exports, both type helpers, an extra brand key, and a `// @ts-expect-error` on a config missing `name`/`url`. A declaration that only typechecks in the repo it lives in proves nothing about the `exports` map.
- **The `exports` map became an object** (`types` / `import` / `default`) and the runtime still resolves through it - checked by importing `site-identity` from the packed install, not from a relative path.
- **Every interface keeps an index signature.** The identity a site actually writes carries `theme`, `apps`, `release`, `robots` and legal blocks this package does not own; a closed type would reject the very file it exists to validate. The honest limit is written down in the post: completion works, a typo in an unknown key is not caught.
- **The lane is armed.** `tagTrigger: true` on the identity's `release` block, then `coreforge publish declare` (the renderer) and `coreforge sync`; `publish declare --check` PASS. `sync` alone does NOT re-render that lane - the first attempt left `on: workflow_dispatch` in place and the check named the verb that fixes it.
- **Two edges paid for by the pass before the cut**, both now tests: a name with no ASCII letters or digits defaulted `docs.baseurl` to `/`, and a trailing-slash `url` was refused without naming the fix.

Receipts: tarball 5 files / 15.5 kB unpacked; `npm test` 16/16 (the census leg keeps both manifests equal and refuses a version with no dated CHANGELOG heading); `coreforge check` 0; `sync --check` current; `publish declare --check` PASS; build `8/8 pages rendered`. The tag itself is held until the npm trusted publisher names this repo, workflow `publish.yml`, environment `npm` - a tag that fails auth is a red release for no reason.

## T258-SI-B63DW 2026-12-20 - the suite launcher, and the eyes slot armed

- **The menu is transcribed, not typed.** `apps` came out of govstruct's rendered roster (`govstruct render apps` over a local railyard checkout), 21 entries, this site placed after `coreforge`. Hand-typing 21 blurbs is how the family's crosslink mesh drifted before govstruct existed. **The roster does not carry `site-identity` yet**: `railyard family add` accepted the record (order 29, open-source, Live) and `family sync` wrote it into a govstruct checkout, and both are uncommitted local checkouts. That pair of PRs is the remaining work to make this menu canonical upstream.
- **One list, two headers.** `sync` fanned the same entries into `docs/_config.yml`; the landing renders `AppsMenu.jsx`, the docs render the `apps-menu.html` include. Verified live: 21 names on the landing, the same list on `/site-identity/`.
- **eyestruct is armed, not guessing.** `eyestruct init` seeded `labs/.eyes/`; the pin was left at `UNSET-edit-me` by init and is now the family's current pin (`local-chrome@154.0.8037.57`, `resvg@2.6.2`) with a comment saying no canon exists yet. The matrix covers home (dark + light), `/why/`, `/family/`, `/kit/`. `gate` prints `0 visual artifact(s) all explained by 0 ledger row(s)` - clean, and honest about being empty. Canon still has to be cut by the ratify lane with a browser bundle; nothing here claims a capture.
- **A false red, caught by reading the stage.** The first cut of this lane also ran poststruct over `docs/_site` and failed 28 times on missing canonical/OG/Twitter. The docs layout deliberately carries title + description only - **freestruct fills the rest after the bake**. The audit was reading the wrong stage, so it was removed, and the reason is written where the step would be. `check-head` over the same bytes stays: it passed 11 pages and it is the only place the split signature (an unclosed comment before `</head>`, which moves freestruct's injection anchor) is visible.

Receipts: `test` green with the eyestruct + docs-head steps running (not skipped); `sync:check` PASS; `doctor` 0 fails; `check` 31 gates ran; build 8/8.

### Addendum: the roster change, prepared and validated

Two upstream branches are ready but not pushed (they change governed family data, so they wait on a go):

- **railyard** `ed37b2d` - `packs/public/family/members/site-identity.json` (`id: site-identity`, name `Site Identity`, role `product`, url `https://site-identity.creadev.org`, repo `dhaupin/site-identity`, npm `site-identity`, order `29`, status `Live`, section `open-source`, icon `site-identity`, blurb "The identity contract: one validated site config, read by the shell, the prerenderer and the docs layer.") plus `packs/public/family/compliance/site-identity.json` (`floors` `>=20.19` both, `version.repo` `1.0.0`). `node scripts/check-railyard.cjs` PASS, 30 members; `refresh-compliance --dir` reports this record "already true".
- **govstruct** `ca19057` - `members/site-identity.json` + the regenerated `family.generated.json`, written by `railyard family sync --dir <govstruct> --confirm`. `npm test` 331 pass; `npm run check` PASS, including "the roster matches the railyard sync receipt". **Merge railyard first**: the fence is a checksum of that manifest.

When they land, re-render here: `govstruct render apps` and refresh the `apps` block from the payload (the block is a transcription, and this file records that).

## T259-SI-K7MQD 2026-12-20 - 1.0.0 is served

- **The tag fired the lane and the lane published.** `v1.0.0` -> `publish` run 50601462271: `npm publish (OIDC)` success, "pack the tarball the registry received" success, the post-publish trust ladder success, and the GH release `v1.0.0` carries the CHANGELOG section as its body. `npm view site-identity version dist-tags` -> `1.0.0`, `latest: 1.0.0`. No token exists anywhere in the path; the trusted publisher (repo `dhaupin/site-identity`, workflow `publish.yml`, environment `npm`) was already configured, so the tag was the only missing input.
- **The artifact was verified, not assumed.** A clean consumer (`npm i site-identity@1.0.0` in an empty dir) imports the four exports; `defineSite` composes `docs.url` from `host` + the derived `baseurl` (`/acme`); `defaultsFor` fills description/author/wordmark/maker/org; `validateSite` returns `string[]` and refuses all four probe cases with the fix in the message - trailing slash, missing `url`, scheme-less `docs.host`, trailing-slash `docs.baseurl`. `tsc` with `strict` + `nodenext` compiles against the shipped d.ts, an extra brand key passes through the index signature, and a config without `name` is a type error.
- **My first probe was wrong, and the package was right.** I checked `validateSite(...).ok === false` and got four "ACCEPTED" lines. The return is `string[]`, documented that way in both the README and the d.ts. Worth recording because the shape is easy to guess wrong: empty array means valid, and there is no `ok` field to read.
- **Roster PRs are open.** dhaupin/railyard#217 (site-identity order 29 Live, backstruct order 30 and pipestruct order 31 both In Development and repo-only) and dhaupin/govstruct#157 (the sync). Merge railyard first - govstruct's fence is a checksum of that manifest. Both were validated locally: railyard PASS with 32 members, govstruct 331 tests + `FAMILY GENERATED: PASS`.

## T260-SI-M2XRC 2026-12-20 - the launcher issues, and why the package exists

- **The contract's purpose, recorded.** site-identity exists so coreforge, freestruct and prestruct funnel one `site.config.js` instead of each carrying its own copy of the site facts. That is now in AGENTS.md, because it is the reason a reader should care and it was only in a conversation until now.
- **Two issues, not two PRs.** dhaupin/freestruct#102 and dhaupin/prestruct#182 ask for the suite launcher in the docs header: the `apps:` block (transcribed from the roster, never typed), the `<details>` include from coreforge/site-identity verbatim, rendered as the first child of `.header-right`, CSS on tokens only, with the pagefind caution (`hint text` must be CSS-rendered, never DOM text). Neither docs site has an `_includes/` dir today, so the issue names the insertion point by class, not by line.
- **The identity funnel is deliberately NOT in those issues.** It is the bigger job and the reason the package exists; the issues say so in a one-line scope note and stop there, so the menu work does not get tangled with an engine refactor.

## T261-SI-N8WVD 2026-12-20 - the funnel is real: three trees read one declaration

- **coreforge** (`staging`, T010-CORE-W9JHP): `site-identity@1.0.0` exact devDependency, `tests/identity-contract.test.cjs` holds the shipped identity to the contract and reads `web/ssr.config.js` the way prestruct does. **The leg found a hole on its first run**: the shell accepted `url: 'https://x.example/'`, which every surface joins as `${url}/x` - a protocol-relative `//x`. `url` is an origin check now. 680 tests pass, all gates PASS, MANIFEST pin row moved in the same commit.
- **freestruct** (PR #103, merged to `staging`): new `site.config.js`, exact devDependency, `test/site-identity.test.cjs` wired into `npm test`. The leg holds `docs/freestruct.config.yml`'s `site:` block and `_config.yml`'s title + mount to the identity. Battery + docs build green.
- **prestruct** (PR #183, merged to `staging`): new `site.config.js`, exact devDependency, `tests/site-identity.test.mjs` (485 tests pass). The leg holds `example/ssr.config.js` and `docs/_config.yml` to the identity; `js-yaml` became an explicit devDependency because a test now reads the docs config.
- **Both legs exclude the docs meta description on purpose.** `_config.yml`'s description describes the docs pages and is sized for the meta window; the identity's is the site's one line. Comparing them would force one of the two files to lie - the kind of "consistency" that produces a wrong value.

## T262-SI-PZFYQ 2026-12-21 - the url is an origin, and the reason is named

- **Issue #2 closed in the package, not in the shell.** `url` and `docs.host` were checked as "an http(s) string with no space or slash", so `https://u:p@example.com`, `?a=1` and `#top` all passed - and every consumer joins the value: prestruct bakes `canonical`/`og:url`, freestruct builds the sitemap, coreforge lands `docs.host` verbatim in `_config.yml`. Credentials published on every page is the worst shape a config validator can wave through.
- **One regex, one diagnosis.** `ORIGIN = /^https?:\/\/[A-Za-z0-9.-]+(?::\d{1,5})?$/`, plus `originReason()` so the message names what to remove instead of the old catch-all "must carry a scheme" (which told a reader with `https://example.com/sub` to add a scheme it already had). Ports stay legal: `http://localhost:4000` is a preview, for the site and for `docs.host`.
- **The rule stops at the host.** `docs.url` is `host + baseurl` by construction, so a path there is the mount, not a mistake.
- Receipts: `npm test` 19/19 (three new legs: the four refused shapes each matching its reason, a ported origin passing, credentials in `docs.host` in the same words); `coreforge check` 0; `sync:check` PASS.
- **Not tagged.** The change sits under `[Unreleased]` at 1.0.0 - the cut is the maintainer's call.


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

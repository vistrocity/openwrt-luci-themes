# Weekly batch workflow

Four new themes every Friday. Automation: a Thursday-evening task builds the next four themes from `BACKLOG.md` and opens a PR;
a Friday-morning task merges it unless the owner has commented to stop it. Tags and GitHub Releases are created by hand by the owner.

## Steps (build)

1. `git fetch origin && git worktree add /tmp/wt-batch -b release/batch-N-YYYY-MM-DD origin/main`
2. Take the first four rows under "Proposed" in `BACKLOG.md`.
3. For each, write a small Python script that calls `tools/lib/build_theme.py` (`make(slug, name, tag, title, light, color, p, extra, btn, svg, batch)`).
   - `p` is the palette dict (see `scaffold.LIGHT` / `scaffold.DARK` for keys), `extra` is the redesign CSS, `btn` comes from `buttons(...)`, `svg` is a new logo.
   - Real redesign, not a recolour; no third-party brands or characters; `prefers-reduced-motion` respected; usable at phone width.
4. Gotchas learned so far:
   - Base CSS hides `header .brand` at 854px and sets `.pull-right`; use `header a.brand` and `header #indicators { display:none !important }` in your overrides.
   - The QA contrast check reads `background-color` only: give gradients a solid colour fallback (`background: <gradient> #hex`).
   - Inline footer scripts are allowed only if they make no network calls, use no storage, no eval, no external URLs.
5. `tools/check-theme.sh <slugs> --qa`, look at `/tmp/owt-qa/<slug>-*-phone.png`, fix findings.
6. `tools/screenshots.sh <slugs>` and view the desktop JPGs; `tools/test-install.sh <slugs>`.
7. Write `releases/<date>/RELEASE_NOTES.md` (copy the last one), update `BACKLOG.md` (move the four to Built; if fewer than 8 Proposed remain, add 8 more ideas).
8. Run `node tools/build-site.js` to refresh the GitHub Pages site (`docs/preview/`, `docs/themes/`, `docs/assets/themes.js`). Include the changes in the PR. Add a vibe for each new theme in the `VIBE` map at the top of that script (unlisted slugs fall back to "Modern & playful").
9. Commit (never commit Reddit drafts or any outreach text), push, open a PR with previews. `main` is protected: merge via PR only (squash).

## Size limit
`check-theme.sh` fails if the files a theme puts on the router exceed 160 KB (themes are 83 to 116 KB today). Make the theme smaller; raise the limit only with Steve's approval.

## Checksums
The installer refuses a theme whose files do not match `tools/checksums.sha256`. After ANY change under `themes/` (including a small fix after `scaffold.py sync`, or a merge conflict in the list) run `tools/checksums.sh` and commit the result; `tools/check-theme.sh` fails while it is stale. `scaffold.py sync` refreshes it too.

## JavaScript tiers
`tools/js-tier.py` classifies every theme (none / light / live) into `tools/js-tiers.txt`; `check-theme.sh` fails if the file is stale and `build-site.js` refreshes it. Header clocks do not count as scripts. Anything that uses `L.rpc`/ubus is classed `live`: the installer then needs `--js`, and the site shows a `JS · live` badge. Give a new scripted theme a one-line note in the `NOTES` map at the top of `tools/js-tier.py`.

### Making a theme live

1. Copy `tools/lib/owt-live.js` unchanged to `themes/luci-theme-<slug>/htdocs/luci-static/resources/<slug>/owt-live.js`.
2. Put widget code in other files under `resources/<slug>/` and get data with `'require <slug>.owt-live as live';`.
3. Make the theme's `install.sh` copy those files (and remember it can be run on its own, without the top-level `--js` check).
4. Network text is untrusted: use `textContent`. No `innerHTML`, no `E()`, no `dom.` in live widget code.
5. Run `tools/check-theme.sh <slug>`, `tools/test-audit.sh` and `node tools/test-live.js`.

Router calls are limited to `tools/lib/live-allowlist.txt`. Do not add to it without the repo owner's approval.
The audit is a pattern scan, not a sandbox, so still read every live theme's code before merging.

# Proverb Adventure v0.44 — release verification

## Verified in this source bundle
- 435 content entries: 180 Myanmar, 255 English, 87 five-question mixed levels.
- All journey questions and 365 daily challenges per language passed the existing regression tests.
- ESLint, TypeScript type check, test:all passed on the available Linux toolchain.
- Every picture clue SVG referenced by the App exists; all 35 curated clue pairs point to a bank entry.
- Content count comes from bankForLanguage, not a hardcoded number.
- Four likely punctuation/spacing duplicates remain flagged for human editorial review; removing them would shift legacy journey indices.

## Still required before claiming production release
1. On the Mac, run `npm ci && npm run lint && npm run test:all && npm run build`.
2. Test iPhone, iPad, desktop, airplane/offline mode, installation and refresh after a deployment.
3. Review all proverb wording and meanings with a fluent editor; current entries are not independently certified.
4. The 500-entry target is **not met** (435 entries; four likely duplicate pairs). Do not display a 500-complete claim.
5. Check hosting's deployment and cache invalidation. `npm run dev` does not deploy production.

## Mac troubleshooting
If `npm run build` reports a missing Rolldown native binding, delete `node_modules` (not source or saved browser data), run `npm ci`, and retry. Avoid copying node_modules between macOS and Linux.

## Saved progress
The patch does not change the existing localStorage keys, content order, or progression logic. Back up the existing project before replacing files.

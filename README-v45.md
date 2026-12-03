# Proverb Adventure v0.45 — 500-entry content milestone

This update appends 67 new candidate proverb entries to `src/levelData.ts` and preserves all existing 435 entries and their order. The 500 count refers to text-unique entries, **not** independently editorially verified proverbs. Some entries are sayings or idioms; a native-language editorial review is required before claiming a fully verified collection.

## Apply
Copy `src/levelData.ts` into the existing v0.44 project. Run `npm run lint`, `npm run test:all`, `npm run build` on your Mac. Do not reset saved progress.

## Notes
- 67 appended entries (36 Myanmar, 31 English); 2 overlap with older entries, yielding 500 unique entries.
- Existing 435-entry order remains unchanged.
- Full Node/TypeScript tests and production build were not executed here because this extracted source lacks installed npm dependencies.
- Review the candidate list `reports/new-entries-v45.json` before public release.

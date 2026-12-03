# Proverb Adventure v0.43 — consolidated verified source

This package combines v0.41 full source, v0.42 learning updates and the missing verify-content.mjs repair. It adds a preflight check that catches missing npm script targets, verifies manifest icons, and checks that Home counts are dynamic. Home now displays the content version separately so the count line wraps less awkwardly. No changes to proverb ordering, saved progress keys, artwork or gameplay rules.

## Mac setup

1. Back up the existing project, then replace files with this archive (do not copy node_modules or dist).
2. Run `npm install` if dependencies are not installed.
3. Run `npm run lint && npm run test:all && npm run build`.
4. Run `npm run dev` to verify the visible content counts: Myanmar 180, English 255, Both 435.
5. Only deploy after the Mac production build succeeds. Verify offline and iPad/mobile manually.

## Test status in current environment

- ESLint: PASS
- TypeScript project build (`tsc -b`): PASS
- Content: PASS, 435 entries, 35 picture clues, 365 daily challenges per mode
- Examples: PASS, 44 v0.42 examples
- Preflight: PASS
- Vite bundling: NOT VERIFIED. Linux Rolldown native binding is unavailable in the Mac-origin node_modules.

## Not yet complete

500 authentic proverbs (currently 435 entries, with possible variants), final editorial review, additional illustrated picture clues, and production/device/offline QA. Do not treat this as final production approval.

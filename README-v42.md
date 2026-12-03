# Proverb Adventure v0.42 — Quality batch

Based on v0.41. Copy the `src`, `public`, and `tests` files into the existing project. This patch keeps the 435-entry bank and its original order, so stored progress is not reset.

- 44 new manually authored situation-specific learning examples (not auto-generated from meanings).
- Home counter text shortened to avoid awkward wrapping; content version v0.42.
- Service-worker cache bumped to v42 to avoid stale home screen.
- Added automated coverage test for examples.

Commands:
`npm run lint`
`npm run test:content`
`node tests/verify-examples-v42.mjs`
`npm run build`

Verified in the build environment: ESLint, TypeScript, content regression, and v42 example tests pass. Vite build is blocked by missing Linux Rolldown native binding; run it on the Mac. No browser/device verification performed.

Still outstanding: expert editorial validation of 435 entries, 500-entry target, full picture artwork, mobile/iPad testing, production PWA/offline testing.

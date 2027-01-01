# Changelog

## 0.1.0-alpha.6 (2027-01-01)

- Add `YouthProjectBooksScreen` and a shared `YouthProjectBooksEditor`, so 4-H / FFA project books can be their own menu entry instead of only a tab inside Economics.
- Move the youth project book state, feed log and printable completion report out of `EconomicsLedgerScreen` into `useYouthProjectBooksEditor`. The economics youth tab and the standalone screen now render one copy.
- `EconomicsModals` no longer renders the project book modal or the report preview, and no longer takes their props.

## 0.1.0-alpha.1 (2026-12-29)

- Initial Alpha V1 extraction of `@askkim/pedigree-economics` (8 source files).

# ADR 0006: One locale config object with Intl-based formatters

- Status: accepted
- Date: 2026-10-17

## Context

Digit style (Western vs Arabic-Indic) and calendar (Gregorian vs Hijri) are open
decisions in the brief. The brief also forbids calling `toLocaleString` directly in
screens and rejects an i18n library for now.

## Decision

- `packages/shared` exports `localeConfig`, the single mutable switch
  (`{ digitStyle: 'western', calendar: 'gregorian' }` by default). Changing both
  values in one place re-styles every formatted date and number in both apps.
- `formatNumber`, `formatDate`, `formatDateTime` are thin wrappers over `Intl` with
  explicit `numberingSystem` (`latn`/`arab`) and `calendar`
  (`gregory`/`islamic-umalqura`) taken from the config; caller options pass through,
  but the config always wins for digits and calendar.
- With `calendar: 'both'`, dates join the Gregorian and Hijri parts with `—` and
  `formatDateTime` appends the time once.
- `packages/ui`'s `DatePicker` consumes the same config: its trigger label goes
  through `formatDate` and it exposes `data-calendar-type` for tests. The
  react-day-picker grid stays Gregorian; a Hijri grid is a `TODO(baraa)`.
- UI strings live in the typed `ar.ts` module (`as const`, with `satisfies` maps for
  role and permission labels), the only source of user-facing text.

## Consequences

- Flipping digits or calendar is a two-value edit; unit tests lock every branch
  (including the `both` join) and the invalid-date behavior (throws `RangeError`).
- No date library is added; Node 22+ and modern browsers ship the needed ICU data.
- `@app/ui` now depends on `@app/shared` so the picker honors the config
  without every caller passing props.

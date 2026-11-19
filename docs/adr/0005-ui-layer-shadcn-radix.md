# ADR 0005: UI layer on shadcn with the Radix base

- Status: accepted
- Date: 2026-10-17

## Context

The brief mandates Radix primitives, RTL everywhere, and a swappable design-token
layer. shadcn CLI 4.22 offers three bases (`radix`, `aria`, `base`); its `init`
command only scaffolds a new standalone project, which does not fit our existing
pnpm monorepo.

## Decision

- Use hand-written `packages/ui/components.json` (style `radix-nova`, `rtl: true`,
  icon library `lucide`) plus `shadcn add` as the component workflow. `radix-nova`
  encodes the Radix base, so generated components import all primitives from the
  unified `radix-ui` package (one dependency, not per-primitive packages).
- Components are vendored in `packages/ui/src/components/ui` and exported through
  the package barrel. Generated code stays unmodified; project-specific wrappers
  (`date-picker`, `toaster`) sit beside it.
- shadcn has no Radix toast, so `toast`/`toaster`/`use-toast` are hand-rolled on the
  Radix Toast primitive.
- Use the official `cn` package instead of the `clsx` + `tailwind-merge` pair (it is
  a drop-in replacement and what generated code imports).
- Calendar is `react-day-picker` v10 via shadcn's RTL-transformed calendar: Intl-based
  formatters, no date-fns import surface. `date-picker` exposes `calendarType` and
  `digitStyle` props defaulting to the `packages/shared` config (wired in step 4);
  Hijri rendering stays a `TODO(baraa)`.
- Fonts are self-hosted (`@fontsource-variable/cairo`); all styling enters apps
  through a single `@import '@app/ui/styles.css'`.

## Consequences

- Vendored components mean we own updates (`shadcn add` re-pulls them) and RTL
  maintenance; logical CSS utilities are already baked into generated classes.
- One fewer direct dependency (`date-fns`) because it is already a transitive
  dependency of react-day-picker.
- The components barrel is tree-shakeable, but initial admin bundle grew to
  ~132 kB gzip with providers; the size budget for `portal` (~106 kB gzip, 150 kB
  limit) stays unaffected until the portal app actually imports UI components.

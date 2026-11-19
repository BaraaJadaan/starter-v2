# ADR 0015: TanStack Router, with code-based routes

- Status: accepted
- Date: 2026-11-19

## Context

React Router types neither paths nor search params. A management app is mostly list screens whose page,
sort and filters belong in the URL, and every `<Link to>` is a place a renamed route breaks silently.

## Decision

- Each app declares its routes in `src/app/router.tsx` with `createRootRoute` and `createRoute`, and
  registers the router type, so `Link`, `navigate` and params are checked at compile time.
- Code-based, not file-based: no generated route tree, and a screen's requirement stays beside its path
  (`withRequirement(requirement, () => import(...))`, now built on `lazyRouteComponent`).
- `createAppRouter(history)` builds the router, so tests pass a memory history.
- Not found is the root route's `notFoundComponent`.

## Consequences

- A list screen can move its state into the URL with `validateSearch` and a Zod schema. `ServerList` keeps
  its own state for now; binding it to the route's search is the next step when a screen needs links to a
  filtered list.

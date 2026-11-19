# Portal app features

One folder per feature. Layout inside each feature:

```
features/<name>/
├─ routes/        # screens mapped to routes (lazy loaded)
├─ components/    # components used only by this feature
├─ api/           # queries and mutations for this feature
├─ hooks/
├─ types.ts
└─ __tests__/     # tests at the route level against mocked API
```

Rule (enforced by eslint-plugin-boundaries, run by Oxlint): a feature may import from `packages/*`
and from its own folder only. It must never import from another feature's internals.
Cross-feature needs go through `packages/*` or a small public `index.ts`.

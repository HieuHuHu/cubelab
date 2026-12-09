# CubeLab contributor guide

CubeLab is a browser-based 3×3 speedcubing practice app with a CFOP reference library and a solve timer. It uses React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router, Lucide, and cubing.js. npm manages dependencies and ESLint checks the source.

## Before starting a task

1. Read the [README](README.md), [architecture](docs/ARCHITECTURE.md), [roadmap](docs/ROADMAP.md), and [progress tracker](docs/PROGRESS.md).
2. Check the working tree and read the affected code and its callers. Verify that the documented behavior matches the code before relying on it.
3. Identify the requested behavior and the evidence that will show it works.

## Coding and architecture

- Use typed React function components and hooks. Keep UI near the feature that owns it, use the existing Tailwind styling and accessible controls, and follow the formatting of nearby files.
- Keep timing, statistics, and storage parsing available as testable functions where practical. Reuse existing types and logic before adding abstractions.
- Keep the app runnable as a static, client-side site. Preserve hash routing and browser-local data unless the task explicitly changes that architecture. Keep cubing.js previews lazy-loaded.
- Preserve stable algorithm IDs, the raw solve duration, and existing local storage compatibility. Validate persisted data at the boundary and verify a migration against saved legacy data before changing a schema.
- Keep changes scoped to the task. Preserve existing behavior outside the requested change. Avoid incidental dependency, lockfile, and formatting changes. Leave generated `dist/` and `node_modules/` out of the repository.
- When changing a case, preserve its provenance and check the notation and setup. Use the `source-verified` label only when the cited reference supports it.

## Verification and handoff

- Run `npm run lint` and `npm run build`. Record the outcomes and any warnings.
- For UI changes, exercise the affected path in a browser. Include keyboard or narrow-screen checks where relevant. For storage changes, verify reload and legacy data. For timer calculations, include penalties, DNF, and incomplete averages.
- After each completed task, update [docs/PROGRESS.md](docs/PROGRESS.md) with the date, concrete changes, verification results, remaining issues, and the recommended next task. Update the architecture or roadmap when the task changes either. Record unverified behavior as such and keep historical detail in Git.

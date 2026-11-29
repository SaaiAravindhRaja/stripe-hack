# Repository context

- Source: `SaaiAravindhRaja/stripe-hack`. The owner selected Vite + React with plain CSS and authorised this source migration and GitHub push.
- Keep the architecture static and browser-local. React state owns selections, growth and the enquiry dialog; `src/components/TerrariumPreview.jsx` owns SVG rendering. Keep pure matching/growth rules and demo data in `src/domain/model.js`.
- Do not add a backend, database, router, state library, UI framework, paid AI service or persistence without a concrete requirement.
- Use a Node version satisfying package.json. Install with `npm ci`; develop with `npm run dev`; verify with `npm run check`; inspect the built app with `npm run preview`.
- Preserve keyword matching, honest no-match/unknown-prompt feedback, all customisation options, capped/resettable growth, accessible dialog dismissal/focus return and responsive layouts.
- Keep interactions non-transactional, without storage, personal/location data, external assets or APIs. Plant content is not expert-verified. Preserve the production content security policy.
- Commit source and the npm lockfile. Exclude dependencies, build output, credentials, databases, runtime state and backups. Keep scratch work outside the project root.
- Read `docs/PRD.md` and README before changes. Hosting/deployment and independent review remain separate from a source push. The original Riven job/worktree is retained as prior-build evidence; do not treat its review status as verification of newer React revisions.

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Business data (profiles, opportunities, courses, requests, notifications, history, manager applications) lives in Lovable Cloud and is read/written only through the React Query hooks in `src/lib/data.ts`; `src/lib/app-state.tsx` holds screen state (theme, filters, modal, toast) and the auth session — keeps one data path and lets RLS enforce access.
- Roles live in `user_roles` (`admin`, `gestor`) checked with `has_role`; manager access is granted only through the `review_manager_application` function, and the first manager account becomes admin via the signup trigger — privileges never come from user-editable fields.
- Multi-row side effects (protocol numbers, notifications, history, seat counts) run in database triggers/functions, not in the browser — keeps them atomic and tamper-proof.
- Pure business rules (filters, indicators, demand, recommendations, profile completion) live in `src/lib/np-logic.ts` and are covered by `src/test/np-logic.test.ts` — keeps rules testable without React.
- Pop-ups are driven by a single `modal` value in app state and rendered by `ModalHost` in `src/components/np/Overlays.tsx` — one place for focus, Escape and backdrop handling.
- The `/cidadao` and `/gestor` layout routes are `ssr: false` and guard access with `ProfileArea` (`src/components/np/Guard.tsx`): no session redirects to `/acesso?perfil=…&voltar=…`; wrong account type or unapproved manager shows a message — the session lives in the browser, and RLS is the real data guard.
- Styling uses the prototype's class vocabulary (`.btn btn-*`, `.panel`, `.badge`, `.np-grid`, …) defined in `src/styles.css`; button variants are prefixed `btn-` to avoid clashing with Tailwind utilities like `outline`.
- Repository delivery keeps a transactional consolidated schema in `db/01_create_schema.sql` derived from the ordered migrations and an optional isolated-evaluation seed in `db/02_seed.sql`; neither runs on application startup — reproduction must not populate the published database.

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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Public store data (units, categories, products) is read with the generated browser Supabase client through `queryOptions` in `src/lib/store-queries.ts`; admin writes also use that client and are enforced by RLS with `has_role(..., 'admin')`. Why: no privileged key is needed anywhere.
- Panel access lives in `public.user_roles`; granting, revoking and listing accounts go through the `set_panel_access` / `list_panel_accounts` database functions. Why: role changes must be checked in the database, never in the browser.
- Money is stored as integer cents and formatted with `formatBRL` from `src/lib/store.ts`. Why: avoids rounding errors.
- Product photo uploads go to the private `product-images` bucket and are saved as long-lived signed URLs in `products.image_url`. Why: the workspace blocks public buckets.
- Pricing and WhatsApp order rules are pure functions in `src/lib/store.ts`, covered by `src/test/store.test.ts`.

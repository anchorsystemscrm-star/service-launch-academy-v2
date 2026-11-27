# Data persistence inventory

## Ownership and scope

Workspace keys in `utils/storage.ts` use `<base-key>:<Supabase-user-id>` under the current browser origin. Most values are maps indexed by unchanged catalog business IDs. Supabase Auth separately stores session material under its existing `sb-<project-host-prefix>-auth-token` key and related `-code-verifier` and `-user` keys. Application cookies mirror access token, selection and tier as `sla-access-token`, `sla-selected-business` and `sla-tier`. The active ID is `sla_current_user_id`. Task 01 adds `sla_suspended_user_id` as an owner pointer without any session token or tier. The application does not authorize reads through that pointer.

| Key | Shape and operations that replace or remove data |
| --- | --- |
| `sla_selected_business` | Service ID or null. Dashboard's service selection replaces the ID and synchronizes its cookie. It does not change the active Blueprint. |
| `sla_active_blueprint` | Service ID or null. Blueprint can replace the active ID or toggle it off. |
| `sla_progress_map` | Business ID to original 13-element week array or current `{weeks,tasks}` record. Desktop week and checklist controls can set or clear a flag. Mobile completion can mark all weeks mapped to a finished stage. Reopening clears the task and mapped weeks. An invalid week array or mismatched per-stage checklist length normalizes to false and can be persisted on the next edit. Position-based task records can also attach to the wrong task if ordering changes. |
| `sla_milestone_map` | Per-business milestone booleans. Mobile marks achievement separately from task/week state. The storage setter supports replacing a flag. |
| `sla_blueprint_task_output_map` | Per-business task-ID booleans. Coach link interactions mark availability before the AI result is confirmed. The storage setter supports replacing a flag. |
| `sla_business_panel_map` | Per-business editable fields and `updatedAt`. Field and grouped suggestion actions overwrite the fields they touch, including intentionally blank entries. Fields are merged over derived catalog, progress and KPI values. |
| `sla_kpi_map` | Per-business current leads, quotes, jobs won, jobs completed, revenue and reviews. A field edit writes a replacement snapshot for that business. There is no stored dated history. |
| `sla_chat_map` | Legacy chat arrays. The legacy hook can seed an intro or replace a business history, and the Coach fallback can read the current account's scoped history. No automatic import reads unscoped history. |
| `sla_coach_conversation_map` | Per-business turn arrays. Initialization writes the scoped legacy history or an intro. On submit the page writes the optimistic array, then replaces it with the response or error turn. Appending also writes a replacement array. |
| `sla_coach_summary_map` | Working-memory summary string per business. Successful Coach results replace the summary. |
| `sla_coach_saved_output_map` | Saved output arrays per business. Save prepends a record. Delete filters out the selected ID. Both saved outputs and conversation serialization strip image base64 and keep at most two URLs. |
| `sla_subscription_tier` | Current account's tier mirror, replaced on session sync. It grants no independent server authority. |

All scoped maps use synchronous local read/modify/write. Task 01 reads the latest stored value for functional updates and rejects a writer when its rendered owner is no longer active. Simultaneous tabs can still race on whole-key replacement. Coach responses and KPI edits can replace records using an older per-business snapshot. JSON parse failures fall back to defaults, and later edits may replace unreadable values. Browser quota or blocked storage can leave UI edits unpersisted. Clearing site data, ending private browsing, or browser eviction can remove records.

## Authentication and deletion paths

| Event | Audited behavior | Task 01 behavior |
| --- | --- | --- |
| Session refresh or successful bootstrap of the same account | Writes account and tier and deletes all unscoped legacy keys. | Writes session mirrors and leaves that account's workspace and unowned keys untouched. |
| Missing session or lookup failure | Shell could purge the active user's entire namespace. | Clears active ID and application cookies, holds the previous owner pointer for recovery, and blocks protected rendering until the shell and active account agree. Same-account reauthentication restores visibility. |
| Confirmed SDK `SIGNED_OUT` or explicit logout | Purges the current account and unscoped legacy keys and clears cookies. | Purges active or suspended account data, unscoped legacy keys and anonymous variants. Clears cookies immediately on explicit logout. If Supabase sign-out fails, removes that project's browser auth-state keys and navigates fresh to login. Server-side revocation still requires the provider to respond. |
| Bind a different account directly or after suspension | Changes active pointer, leaving outgoing scoped records on the device. Old async writes could resolve against the new namespace. | Purges outgoing active/suspended records before binding the next account. Snapshots and pending writers remain tied to their originating owner, and protected content remounts across an account change. Existing records already scoped to the incoming ID remain eligible for that account. |
| Unscoped legacy keys and anonymous variants | Unscoped values could be deleted during routine auth sync, and a Coach fallback read unscoped chat. Anonymous variants could be opened by storage hooks. | No anonymous workspace reads or writes and no unscoped recovery reads. Existing unowned keys remain dormant during same-account restore. First binding without an active or suspended owner, explicit logout, or account switch clears them. |

A terminal provider event emitted as `SIGNED_OUT` follows the clear path even if triggered by the SDK. The application cannot assign old unscoped state to an owner safely. Leave customer records untouched during assessment. Synthetic fixtures cover both legacy week arrays with account ownership and ambiguous legacy keys.

## Remaining decisions

Durable recovery after intentional sign-out requires authenticated cloud persistence with verified row ownership or a separately approved encrypted export whose key is held outside the shared browser. Browser namespaces and a suspended owner pointer protect application routing and stale writes. Plaintext records can still be examined by someone with access to that origin's storage or by same-origin code. Task 01 does not make plaintext storage a security boundary. It does not implement any export, automatic legacy reassignment, schema migration, or write to Supabase.

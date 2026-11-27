# Service Launch Academy development roadmap

## Task 01 baseline

The November 27, 2026 audit identified V2 as the repository containing the current Academy feature set. The default branch and local starting revision both matched audited commit `31f4882ae13d9599b47b04d3c140c086d29f97ef`. Foundation work uses `development/v3-foundation`. The production deployment revision is a separate owner verification item.

Task 01 changes the handling of browser workspace data at authentication boundaries. A missing or failed session lookup detaches the workspace from the application while retaining the last active account's records for same-account recovery. Explicit sign-out, an SDK `SIGNED_OUT` event, or binding a different account clears the outgoing workspace according to the inventory. Account-scoped legacy Blueprint data remains compatible. Unowned records are excluded from application recovery. The branch preserves the existing routes, prices, tiers, catalog, task order, UI design and architecture.

Local storage cannot provide durable private retention between users who control the same browser origin. An owner must approve a durable retention design before expanding it to deliberate sign-out or implementing export. Provider verification, authorization enforcement and billing fulfillment are tracked separately.

## Proposed Task 02 scope

After owner approval, confirm production ownership using [Environment setup](ENVIRONMENT_SETUP.md). Implement a verified server identity and trusted entitlement boundary for AI Coach in an isolated environment. Derive entitlements from a server-owned source, apply request validation and usage budgets, and add negative authorization tests with synthetic accounts. Existing users and plan benefits must be represented by verified entitlements before any rollout. A UI guard and client tier labels remain presentation concerns. Stripe fulfillment and storage cutover can follow independently. If the owner confirms V2 is presently taking live payments, prioritize reconciliation and verified fulfillment immediately alongside that assessment.

## Subsequent increments

1. **Supabase data persistence.** Verify the project, actual migration state, table grants, owner-only row policies and backups. Define the authoritative data model for workspace, Blueprint progress, KPIs and Coach outputs, including stable identity, schema versions, size limits, timestamps and failure states. Use synthetic two-account fixtures to test permissions, cross-device restore and conflict handling. Stage a versioned, same-account, retry-safe import with explicit conflict rules and acknowledgement before any local retirement. Preserve unowned records only through a separate owner-approved recovery process. Decide whether to retain Coach conversations and images and what retention and deletion rules apply. Historical KPIs need an explicit dated period model.
2. **Stripe fulfillment.** Verify product and price IDs, cadence, customer and subscription ownership, and any existing webhook consumers. Bind new Checkout sessions to verified Academy accounts. Protect server-owned entitlements with signed and deduplicated webhook handling, lifecycle reconciliation, and a defined policy for trial, renewal, dunning, cancellation and refunds. Test in Stripe test mode before any rollout. Treat existing live subscriptions as a separate reconciliation task.
3. **Mobile UI.** Change the shared shell first in its own branch once auth and storage regression evidence is repeatable. Preserve handlers, routes, task ordering and storage contracts. Exercise Dashboard, pricing and the workspace before changing Coach and Blueprint. Keep the two Blueprint flows covered at their current breakpoints before approving any change to completion semantics.

## Rollback

On a dedicated branch, use `git revert <foundation-commit>` to undo the code and documentation as one change and run the build and regression checks appropriate to that revision. No data migration accompanies this change. The old implementation can delete scoped and unowned local records during session restoration and removes no suspended-owner marker. Before enabling an older build for users who may have suspended data, keep them on the foundation-aware build through same-account recovery or verify a separately approved recovery procedure. Rolling back code does not restore browser records already deleted by a sign-out, account switch or storage clearing. Keep production branch and deployment settings under the owner's release controls.

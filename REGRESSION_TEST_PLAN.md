# Regression test plan

## Reproducible checks

Run from the V2 repository root with Node 24 and the locked npm dependencies.

```sh
npm ci
node --test --test-isolation=none tests/foundation.test.cjs
./node_modules/.bin/tsc --noEmit --incremental false
npm run build
git diff --check
```

The fixture contains two synthetic account IDs, complete scoped data for A, distinct scoped data for B, and unowned and anonymous legacy records. The suite runs actual storage hooks in a small state/effect adapter with an in-memory browser store and cookie jar. It also runs real KPI, Blueprint and tier helpers. It exercises the Supabase local cleanup function without making requests. The adapter checks data behavior. Browser scheduling and provider lifecycle require separate smoke coverage.

| Covered | Expected result |
| --- | --- |
| Missing session and same-account reauthentication | App identity and cookies detach. No signed-out data read. Reauthentication restores every scoped key, including Coach state. |
| Confirmed sign-out, including a suspended owner | Workspace and cookies clear for the outgoing owner. Reauthentication after deliberate sign-out starts empty. Unrelated scoped records are preserved. |
| Browser auth cleanup fallback | The configured Supabase project's auth keys are cleared. Another project's key is untouched. |
| Switch from active or suspended account | Account B sees B's data. Account A's record set is cleared and its pending writer cannot overwrite B. |
| Legacy Coach and Blueprint records | Scoped legacy Coach history loads. Unowned chat cannot populate a new conversation. Legacy week arrays persist when a modern task record is written. |
| Service selection, active Blueprint and workspace | Selection and activation remain independent. Field overrides, blank values and timestamps survive remount. |
| Task and week completion | Task and week flags remain independent. Correct stage completion requires both. Reopen and reset persist. |
| KPI scoring | Exact minimums count. Three of four is on track and two is behind. Phase boundary and stored snapshot are preserved. |
| Existing access rules | Preview, Core, Pro and Elite ordering and Coach mode limits remain consistent. |

## Browser and provider smoke checks

In a separate browser profile, use a local auth fixture or staging-only Supabase project. Seed the JSON fixture with account-qualified keys using the actual synthetic account IDs. Verify login and direct route access before seeding. Use an expired or missing browser SDK session with a stale Academy cookie to surface the restoration path. Verify the login screen and detached cookies, sign in as A to recover the Business fields, then repeat the suspension and sign in as B. Confirm A's scoped keys are gone and B sees only its own records. On sign-out, confirm protected routes redirect and check that all project auth keys were cleared, including when a local mock returns an error for the logout endpoint.

In a staging provider, also verify email confirmation, normal session refresh and terminal refresh errors, and two tabs covering an account switch and concurrent form edits. At phone and desktop widths, check Blueprint task completion, week mapping, reopening, milestone prompts, active Blueprint selection, and business change. In Business and Benchmarks check local reload. In Coach test that a pending result from A cannot write to B, then verify a synthetic saved output lifecycle. Use test-only provider credentials as needed. Payment fulfillment, cloud persistence and live production verification are separate work.

## Task 01 execution

The local Chromium smoke test used a disposable browser profile and a synthetic loopback Auth server. It passed protected-route redirection after a lost SDK session, same-account recovery, isolation and cleanup on switching to B, and local session cleanup when the mock logout endpoint returned HTTP 503. The test contacted no live Auth provider. Staging-provider validation and simultaneous multi-tab transitions remain pending.

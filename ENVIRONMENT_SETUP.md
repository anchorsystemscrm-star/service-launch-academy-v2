# Environment setup and production verification

## Isolated local setup

Use the existing V2 architecture and start from `development/v3-foundation`. Use Node 24 for the built-in test runner's synchronous module hooks. Task 01 used Node 24.22.3 and npm 11.19.1. Use `npm ci` with the tracked lockfile. Where the default npm cache is unwritable, use `npm ci --cache /tmp/sla-npm-cache`. The lockfile pins Next.js 14.2.35, React 18.3.1, Supabase JS 2.99.1, OpenAI 6.32.0, Stripe 20.4.1, Tailwind 3.4.19 and TypeScript 5.9.3. The existing scripts are `npm run dev`, `npm run build` and `npm run start`.

Run the automated checks in [Regression test plan](REGRESSION_TEST_PLAN.md). For authenticated smoke testing, use a dedicated browser profile and synthetic accounts against a local fixture server or an isolated Supabase project. Put sandbox configuration in a local-only env file or shell. Run `git check-ignore .env.local` before using a file. The audited `.gitignore` contains tracked conflict markers, so check staged paths directly before committing. Keep production records and credentials out of development and preview deployments.

## Variables to verify by name

| Variable | Application use |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public browser configuration for the intended Auth project. Check the associated project and key type. |
| `NEXT_PUBLIC_APP_URL` | Canonical application origin for Checkout returns. Checkout falls back to the incoming origin if absent. |
| `OPENAI_API_KEY` | Server-only Coach credential. Verify it is configured for the intended provider project and spend limits. |
| `OPENAI_COACH_PRIMARY_MODEL`, `OPENAI_COACH_FAST_MODEL`, `OPENAI_COACH_MODEL`, `OPENAI_IMAGE_MODEL` | Optional model overrides. Check model availability if set. |
| `STRIPE_SECRET_KEY` | Server-only key for the intended Stripe account and mode. |
| `STRIPE_CORE_PRICE_ID`, `STRIPE_PRO_PRICE_ID`, `STRIPE_ELITE_PRICE_ID` | Actual Checkout mapping. Verify product, nickname, active flag, currency, amount and interval for each tier. |
| Future webhook secret | V2 does not currently consume one. Define the name and endpoint as part of Stripe fulfillment. |

## Owner verification checklist

Direct provider verification was outside the connected GitHub and local environment access for this task. Use provider dashboards in read-only fashion and share metadata, yes/no results or redacted screenshots. Keep secret values, raw exports, payment addresses and customer contact data inside owner-controlled systems.

| Item | Owner steps and requested evidence |
| --- | --- |
| Vercel production repository and commit | Open the project in Vercel. Under Settings → Git, record the connected repository, project root and production branch. Under Deployments, open the active Production deployment and record its deployment ID, canonical domain, source SHA, build status and date. Compare the SHA with the intended GitHub revision. Record whether development branches trigger only Preview deployments. |
| Supabase project association | Compare the production Vercel Supabase URL's project ref with the intended project's dashboard reference. Confirm Production and Preview point to the expected separate environments. Report the association without copying key values. |
| Applied migrations and table policy | In the correct Supabase project, inspect migration history for `20260325_user_scoped_workspace.sql` or version `20260325` where available. Verify the three tables, owner RLS policies, uniqueness constraints and update triggers in the schema and policy views, since SQL applied manually may lack a migration-history entry. Record schema evidence and backup/restore availability. |
| Existing authentication configuration | In Supabase Authentication settings, record email/password, confirmation and recovery settings, site URL, allowed redirect origins, relevant JWT/session and expiry settings, and configured providers. Confirm where paid tier metadata is set and who can write it. Validate the intended flow with synthetic accounts outside production. |
| Stripe prices and intervals | In the correct Stripe organization and live/test mode, open Product Catalog and compare the three configured price IDs with their products, amount, currency and annual/monthly interval. Verify active flags and any legacy prices. Check Webhooks for destinations already consuming subscription events. |
| Paying customers and subscription ownership | In Stripe Billing, summarize subscription counts by price/status. Identify which system owns customer/subscription mapping to immutable Academy user IDs and which app or endpoint handles renewals and cancellation. Reconcile unmatched mappings and original-app subscriptions internally. Share counts and unresolved ownership cases without PII. |
| Production environment and release evidence | In Vercel Settings → Environment Variables, verify presence, target environment and branch scope by variable name. In production deployment metadata, identify Node version, commands and the rollback candidate. Report names and configuration status only. |

No production provider settings or data were changed during Task 01.

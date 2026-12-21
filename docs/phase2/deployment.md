# Cloudflare Deployment Through Actions

Owner: Atef | 21 December 2026

## Pipeline

[Workflow](../../.github/workflows/ci.yml): install, lint, unit/API integration tests, seven guest browser/HTTP checks and two real-session browser flows, then Next.js build. The production job depends on those checks and runs only on main pushes or a manual main run. It builds the OpenNext worker, applies versioned D1 migrations, deploys, then checks health and anonymous API denial. Pull requests never deploy. Production deployments are serialized.

The existing main workflow already deployed successfully in [run 50734824775](https://github.com/atefclouds/restaurant-phase1/actions/runs/50734824775). The enhancements on this branch add browser gating, automatic migrations, and post-deploy checks; they require their own successful run after merge.

## Configuration

| Location | Name | State at setup |
| --- | --- | --- |
| GitHub Actions secret | NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY | Already present |
| GitHub Actions secret | CLERK_SECRET_KEY | Development key securely added for local browser tests; value never logged |
| GitHub Actions variable | CLOUDFLARE_ACCOUNT_ID | Configured from the authenticated Cloudflare account |
| GitHub Actions secret | CLOUDFLARE_API_TOKEN | Present; existing main deployment succeeded |
| GitHub Actions secret | CLOUDFLARE_ACCOUNT_ID | Present; workflow accepts this first, with the variable as fallback |
| Existing Worker secret | CLERK_SECRET_KEY | Preserve the running Worker's configuration; the pipeline does not replace it |

GitHub secrets: https://github.com/atefclouds/restaurant-phase1/settings/secrets/actions

Create a Cloudflare token for the project account with **Account / Workers Scripts / Edit**, **Account / D1 / Edit**, and account read permissions needed by Wrangler. Use the Edit Cloudflare Workers template and narrow it to the project account. If the platform requires further permissions, follow its current token editor rather than granting all-account access. Store the result directly as CLOUDFLARE_API_TOKEN in GitHub; do not paste it into chat or commit it. Local Wrangler OAuth is not a permanent CI credential.

## Activation

1. The retry/testing PR #39 is merged. Review and merge the enhanced Actions PR into main.
2. Cloudflare secrets are present. Keep the existing publishable and development secret keys matched for browser tests.
3. Open Actions, choose CI and Deploy, and run it on main if a main push has not already triggered it.
4. Check all quality, migration, deployment, and smoke steps. Keep the successful run link as evidence for #34.
5. After Actions deployment works, disable the independent automatic production deploy in Cloudflare's Git Build settings, or change that integration to upload versions only. Otherwise that separate path can publish without waiting for Actions. Do not claim Actions is the only release gate until this is done.
6. Sign in through the live app and verify orders and bookings after their UI integration. The automatic smoke script proves liveness and anonymous denial only.

The baseline Actions production deployment is verified. The enhanced workflow is prepared and must record its own successful run after merge. Do not claim the new checks ran based only on this document.

## Authenticated test safety

The two authenticated browser tests use real Clerk development sessions and local D1. They create only unique synthetic `+clerk_test@example.com` accounts so Clerk suppresses delivery, then delete those accounts and only their matching local records. They never enable an application auth bypass or point cleanup at remote D1. Session traces are disabled for these tests. Production smoke checks remain separate.

## Commands

From web: `npm run build:worker`, `npm run db:remote -- --force`, and `npm run deploy:worker`. These are the same commands used by CI. The migration is additive and old orders retain NULL retry keys.

## References

- [Cloudflare GitHub Actions guide](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/)
- [OpenNext setup](https://opennext.js.org/cloudflare/get-started)
- [Cloudflare Git build behavior](https://developers.cloudflare.com/workers/ci-cd/builds/)

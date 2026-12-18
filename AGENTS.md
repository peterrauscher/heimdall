# Heimdall

- Heimdall is a read-only GitHub pull request reviewer. `src/heimdall.ts` runs in GitHub Actions with headless OMP and posts inline comment reviews on the lines that introduced bugs. A completed review is not an approval.
- `.github/workflows/heimdall.yml`, `AGENTS.md`, `.heimdall.yaml` and `src/heimdall.ts` come from `master`, never the PR head. The workflow uses `pull_request_target` on the trusted base and never checks out or runs PR head code with the model key or a write token. Preserve trusted base-only permissions, duplicate protection and the `Heimdall` commit status.
- Set the `HEIMDALL_OPENCODE_API_KEY` Actions secret; all Heimdall user-defined secrets must use the `HEIMDALL_` prefix. The reviewer step maps it to the provider-required `OPENCODE_API_KEY` env var. Run `bun test src` for reviewer changes; tests are colocated in `src/heimdall.test.ts` so the root test script picks them up.
- Consumers keep their own `AGENTS.md`, `.heimdall.yaml`, workflow orchestration and local agent skills. They download `src/heimdall.ts` from a pinned trusted commit SHA with a token-free `curl`; never fetch reviewer code from a PR head or consumer checkout. See `docs/github-actions.md`.
- The Astro landing page lives in `landing/` as a separate Bun workspace; keep the reviewer runtime independent of it.
- Commit only owned changes, using Conventional Commits. Target `master` via PR. Keep `.env` files, tokens and local QA captures out of commits and PRs.

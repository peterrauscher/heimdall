# GitHub Actions setup

Heimdall reviews ready, same-repository pull requests into `master` with headless
OMP and posts inline comments on changed lines. A completed review is not an
approval.

## How it stays trusted

- Runs on `pull_request_target` from the trusted base. The workflow, `AGENTS.md`,
  `.heimdall.yaml` and reviewer code never come from the PR head.
- The install step fetches the pinned `src/heimdall.ts` from public raw GitHub
  with a token-free `curl`; no download secret is used.
- Only ready, non-draft, same-repository PRs are reviewed; Dependabot is excluded.
  Runs are serialized per PR, duplicate reviews of the same head SHA are skipped,
  and progress/completion is reported under status context `Heimdall`.
- The reviewer step gets the model key as `OPENCODE_API_KEY` (from
  `secrets.HEIMDALL_OPENCODE_API_KEY`) and non-secret PR metadata only: no
  GitHub token or download token. Paths, sides and lines are chosen by
  `src/heimdall.ts`; the model has no tools and returns only IDs/text.

## Consumer setup

1. For a public repository, create an active Actions policy in Settings → Actions
   → Policies before enabling the workflow. Include only the
   `.github/workflows/heimdall.yml` path and add a restrict events rule that
   allows `pull_request_target` ([GitHub's default public-repo policy](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target#default-policy-for-pull_request_target)).
   Keep the checkout on the trusted base branch and never execute fork head code,
   because `pull_request_target` runs with repository secrets and a write token.
   Test with a fresh ready PR, since startup failures cannot be retried.
2. Copy [`.github/workflows/heimdall.yml`](../.github/workflows/heimdall.yml) to
   the consumer's `.github/workflows/heimdall.yml`.
3. Insert this install step immediately after `actions/checkout`:

```yaml
      - name: Install Heimdall
        if: steps.patches.outputs.review == 'true'
        env:
          HEIMDALL_SHA: '823305c9ac5acaa7c9318fe87f6a91ebd6da23e0'
        run: |
          [[ $HEIMDALL_SHA =~ ^[0-9a-f]{40}$ ]] || { echo 'Pin a full Heimdall commit SHA' >&2; exit 1; }
          curl --fail --silent --show-error \
            "https://raw.githubusercontent.com/peterrauscher/heimdall/$HEIMDALL_SHA/src/heimdall.ts" \
            -o "$RUNNER_TEMP/heimdall.ts"
```

4. In the `Review with Heimdall` step, change the reviewer command:

```diff
-          bun src/heimdall.ts < "$RUNNER_TEMP/patches.json" > "$RUNNER_TEMP/review.json"
+          bun "$RUNNER_TEMP/heimdall.ts" < "$RUNNER_TEMP/patches.json" > "$RUNNER_TEMP/review.json"
```

5. Add a `HEIMDALL_OPENCODE_API_KEY` Actions secret. All Heimdall user-defined
   secrets must use the `HEIMDALL_` prefix; the workflow maps
   `secrets.HEIMDALL_OPENCODE_API_KEY` to the provider-required
   `OPENCODE_API_KEY` env var in the reviewer step.
6. Put review instructions in the consumer base branch's `AGENTS.md` and rules in
   `.heimdall.yaml`. Link or copy from
   [`./example.heimdall.yaml`](./example.heimdall.yaml) or the self-review
   [`../.heimdall.yaml`](../.heimdall.yaml); see [`../AGENTS.md`](../AGENTS.md)
   for the reviewer's own rules. Keep consumer rules, instructions and agent
   skills local. The reviewer reads `.heimdall.yaml` and `AGENTS.md` from the
   trusted base checkout, so a PR cannot change its own rules.

To update `HEIMDALL_SHA` to a newer trusted commit, get the SHA from Heimdall
`master` and replace the value in the install step:

```bash
gh api repos/peterrauscher/heimdall/commits/master --jq .sha
```

Keep the full 40-character commit SHA (the install step validates it) and commit
the consumer change. `bun "$RUNNER_TEMP/heimdall.ts"` runs from the trusted
consumer checkout, so the base configuration applies. Never copy reviewer code
into the consumer or fetch it from a PR head.

## Self-review in this repository

The workflow here runs `bun src/heimdall.ts` directly from the trusted base.
No download step is needed.

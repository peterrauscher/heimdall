# GitHub Actions setup

Heimdall reviews ready, same-repository pull requests into `master` with headless
OMP and posts inline comments on changed lines. A completed review is not an
approval.

## How it stays trusted

- Runs on `pull_request_target` from the trusted base. The workflow, `AGENTS.md`,
  `.heimdall.yaml` and reviewer code never come from the PR head.
- Only ready, non-draft, same-repository PRs are reviewed; Dependabot is excluded.
  Runs are serialized per PR, duplicate reviews of the same head SHA are skipped,
  and progress/completion is reported under status context `Heimdall`.
- The reviewer step gets `OPENCODE_API_KEY` and non-secret PR metadata only: no
  GitHub write token and no `HEIMDALL_READ_TOKEN`. Paths, sides and lines are
  chosen by `src/heimdall.ts`; the model has no tools and returns only IDs/text.

## Consumer setup

1. Copy [`.github/workflows/heimdall.yml`](../.github/workflows/heimdall.yml) to
   the consumer's `.github/workflows/heimdall.yml`.
2. Insert this install step immediately after `actions/checkout`:

```yaml
      - name: Install Heimdall
        if: steps.patches.outputs.review == 'true'
        env:
          HEIMDALL_SHA: '823305c9ac5acaa7c9318fe87f6a91ebd6da23e0'
          HEIMDALL_READ_TOKEN: ${{ secrets.HEIMDALL_READ_TOKEN }}
        run: |
          [[ $HEIMDALL_SHA =~ ^[0-9a-f]{40}$ ]] || { echo 'Pin a full Heimdall commit SHA' >&2; exit 1; }
          headers=(-H 'Accept: application/vnd.github.raw+json' -H 'X-GitHub-Api-Version: 2022-11-28')
          if [[ -n ${HEIMDALL_READ_TOKEN:-} ]]; then
            headers+=(-H "Authorization: Bearer $HEIMDALL_READ_TOKEN")
          fi
          curl -fsSL "${headers[@]}" \
            "https://api.github.com/repos/peterrauscher/heimdall/contents/src/heimdall.ts?ref=$HEIMDALL_SHA" \
            -o "$RUNNER_TEMP/heimdall.ts"
```

3. In the `Review with Heimdall` step, change the reviewer command:

```diff
-          bun src/heimdall.ts < "$RUNNER_TEMP/patches.json" > "$RUNNER_TEMP/review.json"
+          bun "$RUNNER_TEMP/heimdall.ts" < "$RUNNER_TEMP/patches.json" > "$RUNNER_TEMP/review.json"
```

4. Add an `OPENCODE_API_KEY` Actions secret. For a private Heimdall repository,
   also add `HEIMDALL_READ_TOKEN` (see below).
5. Put review instructions in the consumer base branch's `AGENTS.md` and rules in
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

## Private sharing

A public consumer cannot reference a private repository through `uses:` for an
action or reusable workflow. The pinned Contents API download avoids that.

- **Private Heimdall:** create a fine-grained personal access token with
  repository access limited to `peterrauscher/heimdall` and `Contents: Read-only`
  permissions (plus required metadata). Store it as `HEIMDALL_READ_TOKEN` in the
  consumer repository. It is passed only to the install step's environment and
  never to the reviewer or PR code. Rotate it if exposed.
- **Public Heimdall:** leave `HEIMDALL_READ_TOKEN` unset; the install step omits
  the authorization header. Unauthenticated GitHub API rate limits apply; a
  fine-grained token can be used if needed.
- No credentials are configured by this repository. Each consumer owns and
  stores its own secrets.

## Self-review in this repository

The workflow here runs `bun src/heimdall.ts` directly from the trusted base.
No download step or `HEIMDALL_READ_TOKEN` is needed.

# Ship Backbricks `1.0.0-rc.3`

| Artifact | Destination |
| --- | --- |
| Linux amd64 server, worker, dashboard, migration, and setup image | `ghcr.io/backbricks/backbricks:1.0.0-rc.3` |
| CLI and MCP server | `backbricks@1.0.0-rc.3` on npm's `next` tag |
| TypeScript SDK with `/admin` and `/pow` entry points | `@backbricks/sdk@1.0.0-rc.3` on npm's `next` tag |
| Compose archive, both npm tarballs, and `SHA256SUMS` | Downloads on the GitHub prerelease |

The SDK includes the generated API types it exposes. The dashboard, worker, and server share the same versioned image. The GitHub tag also identifies the matching source.

## Maintainer settings

1. Confirm GitHub Actions can create the [organization image](https://github.com/orgs/backbricks/packages/container/package/backbricks). The image job uses the repository's built-in identity with `packages: write`. New GHCR packages default to private. Confirm public visibility after the first push and verify an anonymous pull before publishing the clients.
2. For each npm name, check existing versions, staged entries, ownership and write access. If a package does not exist, [staging a different prerelease](https://docs.npmjs.com/staged-publishing/) creates a public placeholder. Check the placeholder and keep that entry pending. The RC version itself must be free. Rejecting the last staged entry before a first publication previously removed the placeholder.
3. Configure [trusted publishing](https://docs.npmjs.com/trusted-publishers/) separately for `backbricks` and `@backbricks/sdk`. Select GitHub Actions, owner `backbricks`, repository `backbricks`, workflow `release.yml`, and leave the environment blank. Allow direct publishing. npm also enables staging. Leave separate dist-tag management disabled. Verify both connections and complete the first trusted publish within two days.
4. Make sure the maintainer who will create the Git tag can sign it. [GitHub signing keys](https://docs.github.com/en/authentication/managing-commit-signature-verification)

## Review and rehearse

Review the release PR and confirm the test fix in [PR #33](https://github.com/backbricks/backbricks/pull/33) is on `main`. After merge, check CI on the exact release commit and rehearse it with publication disabled. If `main` advances, confirm the run used the intended commit before tagging.

```sh
git fetch origin main
release_commit="$(git rev-parse origin/main)"
gh run list --workflow ci.yml --commit "$release_commit" --event push --limit 5
gh workflow run release.yml --ref main -f push=false -f publish_npm=false
gh run list --workflow release.yml --commit "$release_commit" --limit 5
```

Open the run for `release_commit` and wait for the download preparation and Docker jobs to succeed. The workflow packages both npm tarballs, installs them in an empty directory, builds the image, and runs the production recovery and upgrade scenario. Its downloads are available as the `backbricks-1.0.0-rc.3` Actions artifact. To prepare those downloads locally, use `bun run release:prepare` from the checkout. It writes `dist/release/1.0.0-rc.3`.

## Publish

Create the signed tag on the rehearsed commit. The tag push starts the GHCR job.

```sh
version=1.0.0-rc.3
tag="v$version"
git tag -s "$tag" "$release_commit" -m "Backbricks $tag"
git push origin "refs/tags/$tag"
gh run list --workflow release.yml --commit "$release_commit" --event push --limit 5
```

Wait for the image job and its signed provenance to succeed. Before signing in to GHCR, run the anonymous check below with Bash, curl and jq. It requests an anonymous pull token and requires HTTP 200 for the exact release manifest. Both npm jobs run the same check before Docker login. If it fails, stop and check the version and [package visibility](https://github.com/orgs/backbricks/packages/container/package/backbricks) under **Package settings → Change visibility**. A maintainer must make the package public before publication.

```sh
bash scripts/release/check-public-image.sh "$version"
```

Verify the image against the reviewed commit. The [GitHub CLI](https://cli.github.com/manual/gh_attestation_verify) requires Docker authentication to GHCR for OCI verification, even when anonymous pulls work. The npm jobs sign in with the runner identity and read-only package access before verifying the image. When both trusted publishers are verified, dispatch publication on the same tag.

```sh
docker pull --platform linux/amd64 "ghcr.io/backbricks/backbricks:$version"
gh attestation verify "oci://ghcr.io/backbricks/backbricks:$version" \
  --repo backbricks/backbricks --source-digest "$release_commit"
gh workflow run release.yml --ref "$tag" -f push=false -f publish_npm=true
gh run list --workflow release.yml --commit "$release_commit" --event workflow_dispatch --limit 5
```

If one npm job fails, use **Re-run failed jobs** on the npm run after fixing its access. npm versions are immutable. If a publish returned an error after the registry accepted it, compare the registry's `dist.integrity` and provenance before retrying.

## Verify and announce

The final Actions job compares both published SHA-512 digests to the tarballs, checks the `next` tags and provenance, and verifies a clean install with `npm audit signatures`. If this job fails, retry verification without republishing. To repeat the install locally, run the following commands.

```sh
verify_dir="$(mktemp -d)"
(
  cd "$verify_dir"
  npm install --no-audit --no-fund "backbricks@$version" "@backbricks/sdk@$version"
  npx --no-install backbricks --help
  node --input-type=module -e 'import "@backbricks/sdk"; import "@backbricks/sdk/admin"; import "@backbricks/sdk/pow"'
  npm audit signatures
)
npm view "backbricks@$version" dist.attestations --json
npm view "@backbricks/sdk@$version" dist.attestations --json
```

After both RC versions pass verification, review any pending beta entries. With maintainer approval, reject only the matching beta entries and recheck the RC versions and trusted publishers.

Download the verified artifact from the successful npm workflow run. Set `npm_run` to its run ID. Run these commands from the repository root to use the [release notes](v1.0.0-rc.3.md) from the reviewed commit.

```sh
downloads="$(mktemp -d)"
gh run download "$npm_run" --name "backbricks-$version" --dir "$downloads"
(cd "$downloads" && shasum -a 256 -c SHA256SUMS)
git show "$release_commit:docs/releases/$tag.md" > "$downloads/notes.md"
test -s "$downloads/notes.md"
gh release create "$tag" --verify-tag --prerelease --title "Backbricks $tag" \
  --notes-file "$downloads/notes.md" \
  "$downloads/backbricks-compose-$version.tar.gz" \
  "$downloads/backbricks-$version.tgz" \
  "$downloads/backbricks-sdk-$version.tgz" \
  "$downloads/SHA256SUMS"
```

Follow the [Compose runbook](../../deploy/compose/README.md) from the downloaded bundle on an empty Docker host. The host needs DNS for the deployment hostname, inbound TCP 80 and 443 for Caddy, and Docker with Compose v2. Configure SMTP if you need invitations, password recovery or notifications. Once the image, both npm versions, and the bundle are verified, record the release links under P6.7rc in [PLAN.md](../../PLAN.md) and update the public install docs.

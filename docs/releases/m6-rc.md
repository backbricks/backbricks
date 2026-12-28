# Ship Backbricks `1.0.0-rc.0`

| Artifact | Destination |
| --- | --- |
| Linux amd64 server, worker, dashboard, migration, and setup image | `ghcr.io/nolliebigspin/backbricks:1.0.0-rc.0` |
| CLI and MCP server | `backbricks@1.0.0-rc.0` on npm's `next` tag |
| TypeScript SDK with `/admin` and `/pow` entry points | `@backbricks/sdk@1.0.0-rc.0` on npm's `next` tag |
| Compose archive, both npm tarballs, and `SHA256SUMS` | Downloads on the GitHub prerelease |

The SDK includes the generated API types it exposes. The dashboard, worker, and server share the same versioned image. The GitHub tag also identifies the matching source.

## Maintainer settings

1. Confirm that GitHub Actions is enabled and that the public [GHCR package](https://github.com/users/nolliebigspin/packages/container/package/backbricks) grants this repository write access. The image job uses the repository's `GITHUB_TOKEN` with `packages: write`. [GitHub Container registry setup](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)
2. Confirm that your npm account can publish `backbricks` and can create public packages under `@backbricks`. Just before the first npm run, create a short-lived granular token. Select **Read and write (publish and stage)** for packages and scopes. Include the unscoped CLI and the `@backbricks` scope. If npm requires 2FA for automated publishing, enable **Bypass two-factor authentication** on this token only. Add it as `NPM_TOKEN` under [repository Actions secrets](https://github.com/nolliebigspin/backbricks/settings/secrets/actions). Organization administration permissions alone do not grant publication. [npm token setup](https://docs.npmjs.com/creating-and-viewing-access-tokens/)
3. After both packages are published, revoke the bootstrap token and delete the repository secret. Before the next npm release, configure trusted publishing on both packages for owner `nolliebigspin`, repository `backbricks`, workflow `release.yml`. Complete the first trusted publish within two days of setup. [npm trusted publishers](https://docs.npmjs.com/trusted-publishers/)
4. Make sure the maintainer who will create the Git tag can sign it. [GitHub signing keys](https://docs.github.com/en/authentication/managing-commit-signature-verification)

## Review and rehearse

Review the release PR and confirm the test fix in [PR #33](https://github.com/nolliebigspin/backbricks/pull/33) is on `main`. After merge, check CI on the exact release commit and rehearse it with publication disabled. If `main` advances, confirm the run used the intended commit before tagging.

```sh
git fetch origin main
release_commit="$(git rev-parse origin/main)"
gh run list --workflow ci.yml --commit "$release_commit" --event push --limit 5
gh workflow run release.yml --ref main -f push=false -f publish_npm=false
gh run list --workflow release.yml --commit "$release_commit" --limit 5
```

Open the run for `release_commit` and wait for the download preparation and Docker jobs to succeed. The workflow packages both npm tarballs, installs them in an empty directory, builds the image, and runs the production recovery and upgrade scenario. Its downloads are available as the `backbricks-1.0.0-rc.0` Actions artifact. To prepare those downloads locally, use `bun run release:prepare` from the checkout. It writes `dist/release/1.0.0-rc.0`.

## Publish

Create the signed tag on the rehearsed commit. The tag push starts the GHCR job.

```sh
version=1.0.0-rc.0
tag="v$version"
git tag -s "$tag" "$release_commit" -m "Backbricks $tag"
git push origin "refs/tags/$tag"
gh run list --workflow release.yml --commit "$release_commit" --event push --limit 5
```

Wait for the image job and its signed provenance to succeed. Verify the image against the reviewed commit. When the npm credentials are ready, dispatch publication on the same tag.

```sh
docker pull --platform linux/amd64 "ghcr.io/nolliebigspin/backbricks:$version"
gh attestation verify "oci://ghcr.io/nolliebigspin/backbricks:$version" \
  --repo nolliebigspin/backbricks --source-digest "$release_commit"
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

Download the verified artifact from the successful npm workflow run. Set `npm_run` to its run ID. Run these commands from the repository root to use the [release notes](v1.0.0-rc.0.md) from the reviewed commit.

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

# P6 · Open-source 1.0 implementation

The maintainer approved M6 implementation on 2026-11-24. The 1.0.0 tag and publication follow a separate product documentation and dashboard UI pass. See the [milestone](../MILESTONES.md#m6--open-source-10--v100) and [release decisions](../../OPEN_QUESTIONS.md).

## Delivered

| Area | Implementation |
| --- | --- |
| Production deployment | Caddy TLS, start ordering, read-only non-root app and worker, optional Garage and ClamAV, and first-owner setup. The setup role is operator-only and single-use. [Compose and runbook](../../deploy/compose/README.md) |
| Private storage | Bounded upload proxy tickets, provider-bound targets, server-finalized sessions, immutable copy and scan, and audited attachment downloads. [ADR-0082](../adr/0082-production-bootstrap-and-storage-proxy.md) |
| Recovery and upgrades | Quiesced Postgres and Garage snapshots, encrypted restic retention, preflight verification, fresh-target restore, and an upgrade from the published Forms preview. [Recovery runbook](../../deploy/compose/README.md#backup-and-restore) |
| CLI administration | 87 generated commands cover management and organization operations. Existing scopes and roles remain authoritative. Interactive CLI login uses the signed dashboard session with explicit deployment and organization selection. [CLI admin guide](../../packages/cli/ADMIN.md) · [ADR-0081](../adr/0081-cli-dashboard-authorization.md) |
| Security and release preparation | Dashboard CSP, HSTS, dependency audit, client license-closure check and staged release notes. [Threat model](../SECURITY-MODEL.md) · [Staged changeset](../releases/open-source-1.0.changeset.md) |

## CLI workflow inventory

Use `backbricks admin list --json` as the generated list of operation IDs, role/scope requirements and paths. Every listed operation has a CLI dispatch check. The server isolation suite exercises the real authorization policies. Response bodies and operation-specific validation follow the committed [API contract](../../packages/api-contract/openapi.json).

| Dashboard workflow | CLI mapping | Audit and authorization evidence |
| --- | --- | --- |
| Form entries, attachments and exports | `forms.submissions.*`, `uploads.files.*` | Scoped entry reads, sibling-project denial, private file bytes and audited download in Scenario C. CSV and subject ZIP stream to private files under the existing session policies. |
| Review queue and publication | `reviews.records.*`, `reviews.collection.stats` | Scenario C reads the queue and unpublishes and republishes through the CLI. The underlying mutations write the same review audit events as the dashboard. |
| Module and project configuration | `*.instance.*`, project operations, config plan/apply | Version requirements and plan hashes stay on the existing routes. CLI tests require explicit destructive opt-in. Dry runs are read-only. |
| Members, invitations and organization | `organization.*`, `membership.*`, `invitation.*` | The CLI uses the guarded Better Auth routes. Tests cover organization parameter placement, session policy and logout. |
| Keys, notifications, privacy and activity | `createKey`, `revokeKey`, `notifications.*`, `privacy.*`, activity routes | Scenario C shows one-time session-authorized key issuance and the audited download. Retention, export and erasure policies stay on the existing handlers. |
| Account and browser presentation | `session login`, `session logout` | Account enrollment and password-reset links stay in the account workflow. Visual interactions such as drawer state, clipboard UI and inline preview do not have management counterparts. |

## Verification

- `CI=true bun run check` passed against real Postgres, Garage, ClamAV and Mailpit, including OpenAPI drift and compatibility.
- `bun scripts/deploy/scenario-c.ts <candidate-image> --baseline=ghcr.io/nolliebigspin/backbricks:0.1.0` exercised production TLS and headers, concurrent setup, a 2 MiB scanned proxy upload, a claimed form attachment, publication, scoped and dashboard-session CLI access, encrypted backup and restore, and both minimal deployments. It created a form through the published 0.1.0 image and verified its original entry and revision after upgrade. The CI image job runs the same suite.
- A standard Linux amd64 Docker build passed. The final local Scenario C run used the built dependency and dashboard layers with the final server sources layered on top. GitHub CI builds directly from the Dockerfile.
- The browser suite passed 23 Chromium journeys, including dashboard authentication, both languages, file transfer and the packaged Scenario A integration.
- The client packages are available as local `1.0.0-rc.0` tarballs. Provenance and registry verification remain part of publication.
- The internal standards and specification reviews identified gaps in backup coverage and rotation, proxy addressing and response headers, CLI destructive confirmation, and organization selection. Those findings are addressed in the implementation and tests.

## Release handoff

The implementation merged in [PR #24](https://github.com/nolliebigspin/backbricks/pull/24). The approved M6 candidate combines the pending preview changesets as `v1.0.0-rc.0`. Follow the [release checklist](../releases/m6-rc.md) for the hosted rehearsal and registry verification.

### P6.7rc · Local rehearsal on 2026-12-15

The release worktree starts at `aedc204` on `origin/main`. [PR #33](https://github.com/nolliebigspin/backbricks/pull/33) was still open during this run. Rehearse the merged commit on GitHub before tagging.

- `CI=true bun run check` passed with 736 tests. All seven builds passed. OpenAPI compatibility passed against both `origin/main` and `v0.1.0`. Workflow lint passed and seven local checks exercised the tag and publication guards.
- Changesets reproduced the server version, changelog and four prerelease changesets from a fresh export. `bun run release:prepare` built the Compose archive and two npm packages. All three SHA-256 checksums matched.
- Both `npm publish --dry-run --access public --tag next` checks passed. In a clean directory, Node 20.20.2, Node 24.22.1 and Bun 1.4.4 loaded the SDK, admin and proof-of-work exports and ran the CLI. The installed TypeScript declarations passed a strict consumer check.
- The SDK browser test and all 25 Chromium journeys passed. Scenario A installed both RC tarballs and checked the version advertised by the MCP server. The browser SDK entry measured 4,601 bytes gzipped.
- The Linux amd64 image passed the four module smoke tests. Scenario C verified production TLS, first-owner setup, a scanned upload, Forms, Reviews, encrypted backup and restore, cleanup, the `0.1.0` Forms upgrade and the minimal deployments.
- The extracted archive generated settings using the local candidate image. A second run preserved them. A fresh Forms deployment started with Docker Compose, accepted first-owner setup and returned a healthy readiness response.
- Hosted release jobs, GHCR attestation verification, public npm provenance and a clean install from the published downloads remain open. See the [release checklist](../releases/m6-rc.md).

### P6.7rc · Clean installation on 2026-12-30

A new Hetzner CX23 (Ubuntu 24.04, amd64, 2 vCPU, 4 GB, no swap) had only Docker 29.10.2 and Compose 5.8.1 installed. The installation used the public `v1.0.0-rc.2` release and its runbook, without a source checkout, registry login or cached image. The server was deleted afterward.

- The bundle checksum matched. The anonymous image pull returned the published digest `sha256:da6c7c90…`. All services started in 32 seconds with Forms, Uploads, Reviews and ClamAV. Caddy obtained a Let's Encrypt certificate and only ports 22, 80 and 443 were reachable.
- First-owner setup succeeded once and refused a second run. The npm CLI signed in, created the organization, project and keys, and completed `init`, `validate`, `diff`, `push` and `doctor`.
- A Chromium page using the npm SDK submitted a form with a 2 MB PDF. The downloaded file was byte-identical. A fake PDF was rejected and a PDF containing the EICAR test string was quarantined. A review appeared publicly only after approval and publication.
- A foreign origin and a secret key sent from a website returned 403. A missing key returned 401 and an unknown project returned 404.
- The documented backup restored the entry, file bytes, review and dashboard session after the PostgreSQL and Garage volumes were deleted. The services recovered after a server reboot. Memory use peaked at 2.6 GB.
- Email delivery, sustained load and arm64 were not tested. The run found a dashboard font blocked by the Content-Security-Policy, missing memory requirements, vague JSON usage errors in the CLI and incorrect singular labels. The fixes ship with the next candidate.

Before stable 1.0, finish the docs and dashboard UI review, close Q2 and Q29, finish the legacy source SPDX annotation pass, and rerun the release checks. Stable publication is tracked as P6.7b.

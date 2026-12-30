# @backbricks/server

## 1.0.0-rc.3

### Patch Changes

- [#43](https://github.com/backbricks/backbricks/pull/43) [`6fef116`](https://github.com/backbricks/backbricks/commit/6fef1164b755b43e17bac84c377f099b5e535831) Thanks [@nolliebigspin](https://github.com/nolliebigspin)! - Load every dashboard font under the Content-Security-Policy, use singular labels for one entry or team member, and name the rejected option or command in CLI errors with `--json`. The self-hosting guide now lists memory requirements.

- [#43](https://github.com/backbricks/backbricks/pull/43) [`8b7af04`](https://github.com/backbricks/backbricks/commit/8b7af04b562e94a3776f39bb3b4289e211381cb9) Thanks [@nolliebigspin](https://github.com/nolliebigspin)! - Show the installed CLI version with `backbricks --version`. Include installation instructions, documentation, issue links and keywords in both npm packages. Check anonymous access to the server image before publishing the clients.

## 1.0.0-rc.2

### Patch Changes

- Authenticate the npm release jobs to GHCR before verifying the signed image provenance. Correct the Compose archive checksum command in the release notes.

## 1.0.0-rc.1

### Patch Changes

- Use the Backbricks GitHub organization for the server image, Compose bundle, and npm package source links.

## 1.0.0-rc.0

### Major Changes

- Prepare production self-hosting with optional module profiles, first-owner setup, private storage proxy, backup and restore, and dashboard administration from the CLI.

### Minor Changes

- Add the agent integration surface for forms, uploads and reviews. This preview includes the config-as-code CLI, separately scoped MCP actions, audited test form submissions, installable SDK and CLI candidates, integration docs and examples, and the dashboard agent connection wizard.

- Add review collections for visitor submissions, manual moderation, and explicit publication. Serve paginated reviews and rating distributions with conditional GETs. Add the localized Reviews dashboard, SDK methods, and a testimonials example. Reviews runs with PostgreSQL alone and participates in the shared retention and erasure workflows.

- [#14](https://github.com/nolliebigspin/backbricks/pull/14) [`616ea15`](https://github.com/nolliebigspin/backbricks/commit/616ea156d0841d4bb31db3b57708cab2234fd5ad) Thanks [@nolliebigspin](https://github.com/nolliebigspin)! - Add private file uploads with upload areas, server-finalized storage sessions, detected file types and optional ClamAV scanning. Add the Files dashboard, owner-bound form attachments, audited short-lived downloads and SDK upload progress/cancellation. Include durable object cleanup, complete subject exports, streaming attachment archives and object-backed subject/project erasure. Uploads remains optional; unscanned areas require explicit selection.

## 0.1.0

### Minor Changes

- [#10](https://github.com/nolliebigspin/backbricks/pull/10) [`c880eb6`](https://github.com/nolliebigspin/backbricks/commit/c880eb62ad7936b95773b91f8c02af1a3e250778) Thanks [@nolliebigspin](https://github.com/nolliebigspin)! - First developer preview (milestone M2): the platform core plus the **Forms** module.

  - **Forms for any website:** a headless form API with server-side validation and structured field errors, plain HTML posts without JavaScript (success and error pages), proof-of-work spam protection without third-party captchas, a honeypot, a spam folder, idempotent retries and per-form limits.
  - **Inbox for site owners:** forms from templates, a fields editor that warns before changes affect existing entries, entries with search, filters, status, bulk actions and CSV export (formula-safe), notification emails without entry content by default, retention and automatic purging.
  - **Integration:** copy-ready HTML, SDK and server snippets in the dashboard; a minimal TypeScript SDK (`createClient`, `forms.submit`, not yet on npm); the HTML example in `examples/html`.
  - **Privacy:** export and erasure of one person's data, hard erasure of archived projects, hashed IPs and audit entries for every administrative change.
  - **Self-hosting:** one image for every role, `BACKBRICKS_MODULES=forms` runs with just the app and Postgres.

---
title: Self-host with Docker Compose
description: Try Backbricks locally or deploy the Forms, Uploads, and Reviews release candidate on your own server.
---

The [1.0.0-rc.2 release candidate](https://github.com/backbricks/backbricks/releases/tag/v1.0.0-rc.2) includes Forms, private Uploads and Reviews. Try it on a Linux amd64 test server before upgrading a live site.

## Try it locally

Install Docker with Compose v2. Download or clone the [source repository](https://github.com/backbricks/backbricks) and open a terminal in the checkout. Compose installs the dependencies inside containers.

```sh
docker compose --profile storage up -d
```

1. Sign up at [localhost:5173/signup](http://localhost:5173/signup) with a test email address.
2. Open [Mailpit](http://localhost:8025) and follow the verification link in the email. Use the same `localhost` host name when you sign in.
3. Create an organization and project, then follow the [Forms guide](/docs/forms).

For protected uploads, start the local stack with ClamAV. The scanner downloads its signatures on first launch. [Private uploads](/docs/uploads) explains the upload area's scan policy.

```sh
SCANNER=clamav docker compose --profile storage --profile scan up -d
```

Stop the local stack from the same checkout. Its database and storage volumes are kept.

```sh
docker compose --profile storage --profile scan down
```

## Deploy to your own server

Use a Linux amd64 server with at least 4 GB of memory when virus scanning is enabled. ClamAV alone uses about 1.7 GB. Plan for more memory if you expect heavy traffic or share the server with other apps.

1. Download `backbricks-compose-1.0.0-rc.2.tar.gz` and `SHA256SUMS` from [the release assets](https://github.com/backbricks/backbricks/releases/tag/v1.0.0-rc.2).
2. Verify the checksum and extract the archive using the commands in the release notes. Open the extracted directory. Its `IMAGE` file selects `ghcr.io/backbricks/backbricks:1.0.0-rc.2`.
3. Follow the [Compose runbook](https://github.com/backbricks/backbricks/blob/v1.0.0-rc.2/deploy/compose/README.md#configure-and-start) to configure HTTPS, select modules, create the first owner and set up backups.

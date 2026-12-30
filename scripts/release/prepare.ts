// SPDX-License-Identifier: AGPL-3.0-only

import { createHash } from 'node:crypto';
import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { $ } from 'bun';
import { z } from 'zod';

import { REPOSITORY_ROOT } from '../api/paths.ts';
import { packageClients, releaseVersionSchema } from './package-clients.ts';

// Never archive a deployment directory wholesale. It can contain credentials and backup data.
const composeFiles = [
  '.dockerignore',
  '.env.example',
  'Backup.Dockerfile',
  'Caddyfile',
  'README.md',
  'backup.sh',
  'compose.yaml',
];

const { version } = z
  .object({ version: releaseVersionSchema })
  .parse(await Bun.file(join(REPOSITORY_ROOT, 'apps/server/package.json')).json());
const scratch = await mkdtemp(join(tmpdir(), 'backbricks-release-'));
const output = join(REPOSITORY_ROOT, 'dist/release', version);
const bundleName = `backbricks-compose-${version}`;
const bundle = join(scratch, bundleName);
const archive = `${bundleName}.tar.gz`;
const cli = `backbricks-${version}.tgz`;
const sdk = `backbricks-sdk-${version}.tgz`;
const clients = join(REPOSITORY_ROOT, 'dist/clients');

try {
  await packageClients(version);
  await mkdir(bundle);
  await Promise.all([
    ...composeFiles.map((name) =>
      copyFile(join(REPOSITORY_ROOT, 'deploy/compose', name), join(bundle, name)),
    ),
    copyFile(join(REPOSITORY_ROOT, 'LICENSE'), join(bundle, 'LICENSE')),
    Bun.write(join(bundle, 'IMAGE'), `ghcr.io/backbricks/backbricks:${version}\n`),
  ]);
  await $`tar -czf ${join(scratch, archive)} -C ${scratch} ${bundleName}`;

  const install = join(scratch, 'install');
  await mkdir(install);
  await $`npm --prefix ${install} install --ignore-scripts --no-audit --no-fund ${join(clients, cli)} ${join(clients, sdk)}`;
  const binary = join(install, 'node_modules/backbricks/dist/backbricks.js');
  await $`node ${binary} --help`.quiet();
  const installedVersion = (await $`node ${binary} --version`.quiet()).text().trim();
  if (installedVersion !== version)
    throw new Error('Packed CLI version does not match the release.');
  await $`node --input-type=module -e ${"import '@backbricks/sdk'; import '@backbricks/sdk/admin'; import '@backbricks/sdk/pow';"}`
    .cwd(install)
    .quiet();

  await mkdir(output, { recursive: true });
  await Promise.all([
    copyFile(join(scratch, archive), join(output, archive)),
    copyFile(join(clients, cli), join(output, cli)),
    copyFile(join(clients, sdk), join(output, sdk)),
  ]);
  const checksums = await Promise.all(
    [archive, cli, sdk].map(async (name) => {
      const bytes = await Bun.file(join(output, name)).arrayBuffer();
      return `${createHash('sha256').update(new Uint8Array(bytes)).digest('hex')}  ${name}`;
    }),
  );
  await Bun.write(join(output, 'SHA256SUMS'), `${checksums.join('\n')}\n`);
  process.stdout.write(`Verified release artifacts are in ${output}\n`);
} finally {
  await rm(scratch, { recursive: true, force: true });
}

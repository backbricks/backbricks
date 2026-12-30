import manifest from '../package.json' with { type: 'json' };

// The release builder injects the version used for the staged npm manifest.
declare const BACKBRICKS_CLI_VERSION: string;
export const version =
  typeof BACKBRICKS_CLI_VERSION === 'undefined' ? manifest.version : BACKBRICKS_CLI_VERSION;

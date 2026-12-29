# ADR-0083: Optional commit sign-offs

- **Status:** accepted
- **Date:** 2026-12-29
- **Related:** P6.7rc, [ADR-0004](0004-tooling.md), [ADR-0016](0016-licensing.md)

## Context

The commit hook and pull request workflow required a Developer Certificate of Origin (DCO) trailer on every contribution. The maintainer requested removal of this requirement.

## Decision

Contributors may omit the `Signed-off-by` trailer. This supersedes the DCO requirements in ADR-0004 and ADR-0016. Contributions continue to follow the license of the component they change.

## Consequences

The commit hook still validates Conventional Commit subjects. CI no longer checks for a DCO trailer. Existing commits and their sign-offs remain intact. Human review before merge and signed release tags remain required.

## Alternatives considered

Keeping the check only in CI would still require a sign-off before a pull request could pass.

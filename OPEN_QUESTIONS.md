# Maintainer decisions

Resolve these at their task gates. Record approved architecture decisions in [ADRs](docs/adr/). [Historical decisions through M5](https://github.com/backbricks/backbricks/blob/a9fc3188aeca064fcbb87ea63911d0d713fcf362/OPEN_QUESTIONS.md) retain prior Q and D references.

## Q2

**Who owns and can publish the npm packages?** Proposed closure pending maintainer review. GitHub Actions published [backbricks](https://www.npmjs.com/package/backbricks) and [@backbricks/sdk](https://www.npmjs.com/package/@backbricks/sdk) through npm trusted publishing for `backbricks/backbricks` and `release.yml`. The [RC.2 verification job](https://github.com/backbricks/backbricks/actions/runs/52683599261) matched both registry SHA-512 digests to the archives, checked `next` and provenance, installed both packages in a clean directory, ran the CLI, imported all three SDK entry points and passed `npm audit signatures`.

## Q28

**Which interactive sign-in should the CLI use for session-only administration?** Prefer browser-mediated user authorization that preserves the existing role and session checks and the authenticated user in the audit trail. Project keys remain the automation credential for scoped operations. I7 requires a dashboard session for key creation, so the CLI must preserve that requirement, including an authenticated browser step if the design needs one. P6.9 implements the existing dashboard sign-in endpoint and private per-deployment session storage. The server controls expiration and revocation. Review the terminal flow decision in [ADR-0081](docs/adr/0081-cli-dashboard-authorization.md). [Authorization baseline](docs/adr/0028-management-principals-and-permissions.md)

## Q29

**Who signs off on the 1.0 license, trademark and release?** The maintainer arranges the license/trademark review, approves publication, and assigns the signer and publisher before P6.7b. [Licensing](LICENSING.md) · [Trademark policy](TRADEMARKS.md) · [Release workflow](CONTRIBUTING.md#releasing-maintainers)

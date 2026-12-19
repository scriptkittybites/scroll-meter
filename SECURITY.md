# Reporting a security issue

Use the repository’s **Security → Report a vulnerability** option for private reports. Include the extension version, browser, operating system, expected behavior and a minimal reproduction using a synthetic page. Never include credentials, real browsing history or a browser profile. If private reporting is unavailable, open a public issue asking for a private contact channel without posting sensitive details.

## Trust boundaries

- The extension starts without host grants. Prefer granting a single site. The browser manages allowed origins. Revoke access in Settings.
- The worker validates message versions, sender context and access before crediting travel. Receipts and totals share a transaction to prevent duplicate writes.
- The extension bundles its own scripts and artwork. The extension-page content security policy blocks network connections. No account, backend or analytics service is required.
- A webpage can move its own content, notice or remove the temporary overlay, and influence measurements. This is a personal estimate and unsuitable for rewards with monetary value.
- Local storage is not a backup. Anyone with access to the browser profile may have access to saved totals.

Before distributing a build, run the tests, inspect manifest permissions, audit dependencies and verify archive contents. See [validation notes](docs/beta.md) for limitations.

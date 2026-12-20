# Security

If you spot a security or privacy issue, please report it privately via GitHub's **Security -> Report a vulnerability** tab instead of opening a public issue. Include the extension version, browser, OS, and steps to reproduce on a test page (don't send personal browser profiles or browsing history).

## Scope & boundaries

- The extension installs with no site access by default. Content scripts only run on sites you allow, and you can revoke access anytime.
- Everything is bundled locally and `connect-src 'none'` blocks network requests from extension pages. There is no server or analytics.
- The background worker checks sender origin, protocol version, top-frame context, and sequence numbers before updating IndexedDB so retries don't double-count scroll batches.
- A webpage can always scroll itself with scripts or remove the temporary celebration element from its DOM, so treat distances as a fun personal counter rather than tamper-proof data.
- Saved totals sit in local IndexedDB inside your browser profile, so anyone with access to your computer user account can inspect or clear them.

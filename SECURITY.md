# Security Policy

## Supported versions

Only the latest release gets security fixes.

## Reporting a vulnerability

**Do not open a public issue.** Use **Report a vulnerability** under the repository's [Security tab](https://github.com/chethanyadav456/Oppwire/security/advisories/new).

Include what you found, how to reproduce it, and what an attacker could do with it. Do not include real feed data or keys.

You can expect a first reply within 7 days. This is a small project, so fixes take as long as they take, and you will be told where yours stands. Please give us 90 days before disclosing publicly.

## What is in scope

- The local backend: authentication, pairing, CORS and host checks, handling of untrusted post content
- The browser extension: what it reads, stores and sends
- The desktop app: rendering of post content, opening links, updates
- Handling of API keys
- The release workflow and published installers

## Out of scope

- Problems that need an attacker who already controls your user account or machine
- Platform terms of service questions

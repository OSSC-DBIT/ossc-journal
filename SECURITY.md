# Security Policy

This is a static blog, so the attack surface is small, but we take reports seriously.

## Reporting a vulnerability

Please **do not** open a public issue for a security problem. Instead:

- Use GitHub's **private vulnerability reporting** (the "Report a vulnerability" button under the Security tab), or
- Email the core team at `contact@ossc-dbit.org.in` with the details.

Include what you found, how to reproduce it, and the impact. We will acknowledge your report, investigate, and keep you updated on the fix.

## Scope

In scope: this repository and the deployed site at the OSSC subdomain. Out of scope: third-party services we link to, and the vendored libraries (report those upstream).

## Good to know

- The site serves only static files and runs no server-side code of our own.
- Please do not run automated scanners against the live tunnel; a local copy (`docker compose up`) is fine to test against.

Thank you for helping keep OSSC and our readers safe.

# Security Policy

## Supported versions

Tarjuman is in early development and has no published binary releases yet.
Security fixes are applied to `main`; use the latest commit when testing.

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub's security advisory
flow for this repository. Do not open a public issue and do not include API
keys, share tokens, meeting content or other personal data in a report.

Include the affected platform, version or commit, a minimal reproduction, and
the impact you believe it has. We will acknowledge the report, investigate it,
and coordinate disclosure after a fix is available.

## Secrets and local data

AI keys and share tokens are stored at runtime in 0600 files and should never
be committed, logged or included in exports. If a key is exposed, revoke it
with the provider; deleting it from a commit is not enough.

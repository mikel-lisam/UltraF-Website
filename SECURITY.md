# Security Policy

## Scope

This policy covers the UltraF-API **website** in this repository, including the live playground. For vulnerabilities
in the UltraF-API framework itself, report them to the framework repository using the same private process.

## Supported versions

Security fixes are applied to the `main` branch, which is the production site.

## Reporting a vulnerability

**Please do not open a public issue for a security problem.**

Report it privately through a GitHub security advisory:

1. Go to the repository's **Security** tab.
2. Choose **Report a vulnerability**.
3. Describe the problem using the information listed below.

## What to include

- The page or endpoint affected, and the URL.
- Steps to reproduce, or a minimal proof of concept.
- The expected and actual behaviour.
- The potential impact as you understand it.
- Any suggested fix, if you have one.

Do not include real credentials, personal data, or production logs. Use synthetic examples.

## The playground

The playground runs user-submitted code in isolated processes with time, memory, CPU, file-size, and open-file
limits, and a per-client rate limit. Reports about escaping these limits, reading host files, reaching internal
networks, or exhausting shared resources are in scope and are treated with high priority.

## Our process

- **Acknowledgement:** within 3 business days.
- **Assessment:** we confirm the issue and its severity, and tell you the planned fix and timeline.
- **Fix:** we develop and test the fix privately where possible.
- **Disclosure:** we publish a summary once the fix is deployed, and credit the reporter if they wish.

## Safe harbour

We will not take legal action against people who test in good faith, avoid privacy violations and service
disruption, and report issues privately.

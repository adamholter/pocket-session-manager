# Security Notes

Pocket Session Manager is intentionally powerful. It can open Terminal tabs, enumerate live AI terminal sessions, write text into those sessions, and kill them.

Treat it like a private operator tool, not a public SaaS.

## Safe default

- keep it on localhost, your LAN, Tailscale, or another private network
- set a strong `SESSION_PASSWORD`
- run it only on a Mac you trust

## Before wider exposure

If you want remote access beyond a private network, add stronger controls in front of it:

- reverse-proxy auth
- VPN-only access
- path allowlists for new session creation
- rate limiting and request logging

## What not to share

Do not publish:

- `.env.local`
- browser profiles or cookies
- shell history or session transcripts
- screenshots that reveal private prompts, repos, or credentials

## Reporting

If you find a security issue, open a private report with the smallest reproducible description needed. Do not include live passwords, tokens, or personal session data.

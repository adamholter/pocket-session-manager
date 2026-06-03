# Pocket Session Manager

Text your AI terminals from your phone.

Pocket Session Manager is a small mobile-first web app that runs on the same Mac as your AI terminals. It can list active `codex` and `claude` TTY sessions, start a fresh Terminal tab in a chosen project, kill a stuck run, and send text directly into the session.

![Pocket Session Manager login screen](./assets/pocket-session-manager-login.png)

![Pocket Session Manager architecture sketch](./assets/pocket-session-manager-architecture.svg)

## At a glance

- runs on the same Mac as your `codex` and `claude` sessions
- gives your phone a narrow control surface instead of full remote desktop
- starts Terminal tabs, lists live TTY sessions, sends text, and kills wedged runs
- keeps auth intentionally simple so the repo is easy to adapt
- is best kept on a private network, Tailscale, or behind a stronger proxy auth layer

## Why this is useful

If you keep long-running agent sessions on a laptop or Mac mini, you usually have two bad options:

- remote into the whole machine just to nudge one terminal
- wait until you are back at your desk

This app gives you a narrow control surface instead:

- log in from your phone
- see which Codex or Claude Code sessions are alive
- start a new session in `~/some-project`
- kill a wedged session
- send a message into a live terminal

## What it actually does

This repo is intentionally narrow and honest about the runtime:

- lists live `codex` and `claude` processes with a real TTY
- resolves the working directory when possible
- starts a new macOS Terminal tab via AppleScript
- writes messages to `/dev/<tty>` for live sessions
- uses one shared password from `SESSION_PASSWORD`

It does **not** run on Vercel or any other stateless host. It must run on the same Mac that owns the terminal sessions you want to control.

## Requirements

- macOS
- Node.js 18+
- Terminal.app
- `codex` and/or `claude` available on `PATH`

## Quick start

```bash
git clone https://github.com/adamholter/pocket-session-manager.git
cd pocket-session-manager
cp .env.example .env.local
npm install
npm run dev
```

Then open `http://localhost:9247`.

Set a strong password in `.env.local` before exposing it anywhere:

```bash
SESSION_PASSWORD=use-a-long-random-password
```

## Recommended exposure model

Keep this private.

- safest: use it only on your local network
- better remote access: put it behind Tailscale, a VPN, or another private tunnel
- not recommended: exposing it directly to the public internet with only the built-in password check

## How it works

The app stays narrow on purpose:

- the browser talks only to the local Next.js server
- the server enumerates real TTY-backed `codex` and `claude` processes on that Mac
- starting a session opens a new macOS Terminal tab with AppleScript
- sending a message writes directly into `/dev/<tty>` for the selected session
- killing a session sends a local process signal to that session's PID

This is why the repo is useful for private operator workflows and a poor fit for stateless hosting.

## How to use it

1. Open the app on your phone or laptop browser.
2. Log in with `SESSION_PASSWORD`.
3. Refresh to see active TTY-backed `codex` and `claude` sessions.
4. Start a new session by entering a project path such as `~/Projects/my-app`.
5. Expand a session to send text into the live terminal or kill it.

## Security notes

- The app never ships your session list to any third-party API.
- The server must be treated as trusted because it can open Terminal tabs and write to live TTY devices.
- Authentication is deliberately simple so people can adapt it quickly. If you expose this outside a private network, add a stronger auth layer in front of it.
- Review [`SECURITY.md`](./SECURITY.md) before exposing it beyond your own machine or LAN.

## Repo structure

- `app/` - Next.js app router UI and API routes
- `lib/auth.ts` - minimal shared auth helper

## Adaptation ideas

- swap Terminal.app for iTerm or Warp
- add project presets instead of freeform paths
- restrict allowed directories
- replace password auth with your SSO or reverse-proxy auth

## Share notes

This public repo keeps the useful part of the workflow while removing personal machine state:

- no API keys, OAuth tokens, cookies, shell history, or session transcripts
- no private synced notes or browser-profile data
- no hard-coded personal project paths beyond generic examples like `~/Projects/my-app`

## License

MIT

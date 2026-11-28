# 🎯 WordGuess — a two-player, cross-language guessing game

**[wordguess.app](https://wordguess.app)** · a free, open-source, real-time word
game for language learners.

Two players, two languages. One player (the **prompter**) sees a secret word and
gives hints — in the language their partner is *learning* — without ever saying
the word or its translation. The other (the **guesser**) answers in that target
language (full points) or their native language (half). Guess within 10 tries to
score; then the roles swap. Everything is real-time over WebSockets.

## Free, open, and non-commercial

WordGuess is free to use and its source is open under the
[PolyForm Noncommercial License](LICENSE) — use it, run it, and build on it for
any **non-commercial** purpose.

## Features

- **Reciprocal pairing.** When you join a friend's room you're automatically set
  up as the mirror of them: you're confident in what they're learning and
  learning what they're confident in. The server **enforces** this, so a stale
  page or a hand-typed code can never create a mismatched pair.
- **Taboo-checked hints.** The prompter's hints are rejected if they contain the
  secret word or its translation.
- **Exact vs. close scoring.** A correct answer *spelled exactly* in the language
  you're learning earns full points; a typo/casing slip, or any answer in your
  native language, earns half.
- **Two-language reveal.** When a round ends, the word is revealed only in the
  two languages that pair is playing in — not every translation.
- **Reconnection with a grace period.** Drop your connection mid-game and you
  keep your slot (score, role, and the active round) for a grace window; reopen
  the page and you resume right where you were.
- **Invite links.** Share `/room/<code>` and your partner lands straight in the
  join form with the code (and the reciprocal profile) pre-filled.
- **Installable PWA**, with a locally-vendored `socket.io.min.js` (no CDN — works
  on a LAN).

## Running it yourself

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
FLASK_SECRET=dev python app.py        # http://localhost:5050
```

There is **no database and no API key** — rooms live in memory and vanish when
empty. `FLASK_SECRET` only needs to match the sibling reader app if you want a
signed-in reader identity to pre-fill the player's name; otherwise any value (or
the default) is fine.

| Variable | Purpose |
|---|---|
| `FLASK_SECRET` | Signs/reads the optional `buchling` name-prefill cookie. |
| `PORT` | Listen port (default `5050`). |
| `WORDGUESS_RELOAD=1` | Auto-restart on code changes; re-render templates/static per request. |
| `WORDGUESS_RECONNECT_GRACE` | Seconds a dropped player keeps their slot (default `120`). |
| `BUCHLING_BEHIND_PROXY=1` | Trust `X-Forwarded-*` when behind a reverse proxy. |

## Architecture

Vanilla server-rendered Flask + Flask-SocketIO, no build step, no front-end
framework. Self-contained game logic over an in-memory room registry.

| Path | Responsibility |
|---|---|
| `game/engine.py` | The rules: rooms, rounds, scoring, taboo checks, reconnection. |
| `game/rooms.py` | The in-memory room registry + room-code generation. |
| `game/wordbank.py`, `data/wordbank.json` | The CEFR-tagged multilingual word pool. |
| `game/errors.py` | Typed game errors. |
| `app.py` | The Flask-SocketIO server: routes, socket handlers, reconnection, the PWA. |
| `cookie.py` | A vendored, verify-only copy of the reader's signed-cookie logic (name pre-fill). |
| `templates/index.html`, `static/` | The UI (one template, one CSS file, one JS file). |

## Deploying (Docker + Tailscale)

```bash
FLASK_SECRET=$(openssl rand -hex 32) docker compose up -d --build
tailscale funnel --bg --https=8443 http://127.0.0.1:5050
```

## License

[PolyForm Noncommercial License 1.0.0](LICENSE). Free for any non-commercial use.
For commercial licensing, email hi@mek.fyi.

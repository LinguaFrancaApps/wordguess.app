"""WordGuess -- a two-player, cross-language guessing game (standalone).

One player hints at a secret word; their partner guesses it in the language
they're learning. Rooms, reconnection, reciprocity enforcement and the PWA all
live here. There is NO database: rooms are in-memory and disappear when empty.

The only external touchpoint is an optional, signed ``buchling`` cookie (from
the sibling reader app) used purely to pre-fill the player's name -- see
``cookie.py``.
"""

import json
import logging
import os
import threading

from flask import Flask, Response, render_template, request
from flask_socketio import SocketIO, emit, join_room as sio_join_room
from werkzeug.middleware.proxy_fix import ProxyFix

import cookie
from game.engine import MAX_GUESSES, Player
from game.errors import (
    NoActiveRoundError,
    NotYourTurnError,
    RoomFullError,
    TabooViolationError,
)
from game.rooms import RoomRegistry

REQUIRED_PROFILE_FIELDS = ("native_lang", "target_lang")

# --- WordGuess PWA (installable game) -------------------------------------- #
_GAME_MANIFEST = {
    "name": "WordGuess",
    "short_name": "WordGuess",
    "description": "Guess the word your partner is hinting at — in the language you're learning.",
    "start_url": "/",
    "scope": "/",
    "display": "standalone",
    "orientation": "portrait",
    "background_color": "#101418",
    "theme_color": "#101418",
    "icons": [
        {"src": "/static/img/wg-icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "/static/img/wg-icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "/static/img/wg-icon-maskable-512.png", "sizes": "512x512",
         "type": "image/png", "purpose": "maskable"},
    ],
    "related_applications": [
        {"platform": "webapp", "url": "https://wordguess.app/manifest.webmanifest"},
    ],
    "prefer_related_applications": False,
}

# Network-FIRST for /static (always fetch fresh, fall back to cache offline) so
# code changes reach players immediately; never touches pages/socket.io/room.
_GAME_SW = """
const CACHE = 'wordguess-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (!u.pathname.startsWith('/static/')) return;
  e.respondWith(
    fetch(e.request).then((r) => {
      const copy = r.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request))
  );
});
"""


def _game_manifest_response():
    return Response(json.dumps(_GAME_MANIFEST), mimetype="application/manifest+json")


def _game_sw_response():
    r = Response(_GAME_SW, mimetype="application/javascript")
    r.headers["Service-Worker-Allowed"] = "/"
    return r


logger = logging.getLogger("wordguess")
if not logger.handlers:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")


def register_game(app, socketio) -> None:
    """Wire the two-player guessing game onto app/socketio. The game owns "/"."""
    registry = RoomRegistry()
    sid_to_room_code: dict[str, str] = {}

    def _scores_payload(room):
        return {sid: {"name": p.name, "score": p.score} for sid, p in room.players.items()}

    def _players_payload(room):
        return [
            {"sid": p.sid, "name": p.name, "native_lang": p.native_lang, "target_lang": p.target_lang}
            for p in room.players.values()
        ]

    def _broadcast_round_started(room):
        round_ = room.round
        guesser = room.players[round_.guesser_sid]
        prompter = room.players[round_.prompter_sid]
        base = {
            "target_lang": round_.target_lang,
            "guesses_remaining": MAX_GUESSES,
            "scores": _scores_payload(room),
        }
        emit(
            "round_started",
            {**base, "role": "guesser", "guesser_native_lang": guesser.native_lang},
            to=guesser.sid,
        )
        emit(
            "round_started",
            {**base, "role": "prompter", "secret_word": round_.word["translations"][round_.target_lang]},
            to=prompter.sid,
        )

    def _add_player_and_reply(room, data):
        for field in REQUIRED_PROFILE_FIELDS:
            if not data.get(field):
                emit("error", {"message": f"missing required field: {field}"})
                return
        native_lang = data["native_lang"]
        target_lang = data["target_lang"]
        # Enforce reciprocity: the player JOINING an existing room is confident
        # in what the creator is learning and learns what the creator is
        # confident in -- no matter what their client sent (manual code entry,
        # a stale page, etc.). This guarantees the two players are always a
        # valid pair, so each round's word is in the right language.
        if room.players:
            creator = next(iter(room.players.values()))
            native_lang, target_lang = creator.target_lang, creator.native_lang
        player = Player(
            sid=request.sid,
            name=(data.get("name") or "Player").strip()[:40],
            native_lang=native_lang,
            target_lang=target_lang,
            level=data.get("level", "beginner"),
            token=(data.get("token") or "").strip()[:64],
        )
        room.add_player(player)
        sid_to_room_code[request.sid] = room.code
        sio_join_room(room.code)
        logger.info(
            "room=%s joined name=%r native=%s target=%s level=%s (%d/2)",
            room.code, player.name, player.native_lang, player.target_lang, player.level, len(room.players),
        )
        emit(
            "joined",
            {"code": room.code, "sid": request.sid, "players": _players_payload(room)},
            to=room.code,
        )
        if len(room.players) == 2:
            round_ = room.start_round()
            logger.info(
                "room=%s round_started word_id=%s target_lang=%s guesser=%r prompter=%r",
                room.code, round_.word["id"], round_.target_lang,
                room.players[round_.guesser_sid].name, room.players[round_.prompter_sid].name,
            )
            _broadcast_round_started(room)

    def _render_game(**extra):
        # The game is open to everyone; a signed-in identity (the sibling
        # reader's `buchling` cookie) is only used to pre-fill the player's name.
        ident = cookie.verify_cookie_value(
            app.config["SECRET_KEY"], request.cookies.get(cookie.COOKIE_NAME))
        return render_template("index.html", identity=ident or "", **extra)

    @app.route("/")
    def game_root():
        return _render_game()

    @app.route("/manifest.webmanifest")
    def game_manifest():
        return _game_manifest_response()

    @app.route("/sw.js")
    def game_sw():
        return _game_sw_response()

    @app.route("/game")
    def index():
        return _render_game()

    @app.route("/room/<code>")
    def room_page(code):
        # Prefills the join-code field so a shared /room/<code> link drops the
        # second player straight into the join form. If the room exists, the
        # joiner's languages/level are the RECIPROCAL of the creator's (you learn
        # what they're confident in, and vice versa), so we pass them to lock the
        # fields instead of letting the joiner pick a mismatched profile.
        code = code.upper()
        room = registry.get(code)
        invite = None
        if room and room.players:
            creator = next(iter(room.players.values()))
            invite = {
                "native_lang": creator.target_lang,   # you're confident in what they're learning
                "target_lang": creator.native_lang,   # you're learning what they're confident in
                "level": creator.level,
            }
        return _render_game(prefill_code=code, invite=invite)

    @socketio.on("create_room")
    def handle_create_room(data):
        room = registry.create()
        _add_player_and_reply(room, data)

    @socketio.on("join_room")
    def handle_join_room(data):
        room = registry.get(data.get("code", ""))
        if room is None:
            emit("error", {"message": f"Room {data.get('code', '')} not found"})
            return
        try:
            _add_player_and_reply(room, data)
        except RoomFullError:
            emit("error", {"message": f"Room {room.code} is already full"})

    @socketio.on("send_hint")
    def handle_send_hint(data):
        room = registry.get(sid_to_room_code.get(request.sid, ""))
        if room is None:
            return
        text = (data.get("text") or "").strip()
        if not text:
            return
        try:
            hint = room.submit_hint(request.sid, text)
        except TabooViolationError as e:
            logger.info("room=%s hint REJECTED text=%r reason=%s", room.code, text, e)
            emit("hint_rejected", {"message": str(e)})
            return
        except (NotYourTurnError, NoActiveRoundError) as e:
            emit("error", {"message": str(e)})
            return
        sender = room.players[request.sid]
        logger.info("room=%s hint from=%r text=%r", room.code, sender.name, text)
        emit("hint", {"text": hint["text"], "from_sid": request.sid, "from_name": sender.name}, to=room.code)

    @socketio.on("send_guess")
    def handle_send_guess(data):
        room = registry.get(sid_to_room_code.get(request.sid, ""))
        if room is None:
            return
        text = (data.get("text") or "").strip()
        if not text:
            return
        try:
            result = room.submit_guess(request.sid, text)
        except (NotYourTurnError, NoActiveRoundError) as e:
            emit("error", {"message": str(e)})
            return
        sender = room.players[request.sid]
        logger.info(
            "room=%s guess from=%r text=%r correct=%s lost=%s wrong_language=%s",
            room.code, sender.name, text, result["correct"], result.get("lost", False),
            result.get("wrong_language", False),
        )
        emit("guess", {"text": text, "from_sid": request.sid, "from_name": sender.name}, to=room.code)

        if result["correct"] or result["lost"]:
            # Reveal the word only in the two languages this game is played in
            # (the guesser's native + the target), not all five translations.
            langs = {sender.native_lang, sender.target_lang}
            revealed = {l: w for l, w in result["word"]["translations"].items() if l in langs}
            emit(
                "round_result",
                {
                    "correct": result["correct"],
                    "winner_name": sender.name if result["correct"] else None,
                    "score_awarded": result.get("score", 0),
                    "in_target": result.get("in_target", False),
                    "revealed_word": revealed,
                    "scores": _scores_payload(room),
                },
                to=room.code,
            )
            next_round = room.next_round()
            logger.info(
                "room=%s round_started word_id=%s target_lang=%s guesser=%r prompter=%r",
                room.code, next_round.word["id"], next_round.target_lang,
                room.players[next_round.guesser_sid].name, room.players[next_round.prompter_sid].name,
            )
            _broadcast_round_started(room)
        else:
            emit(
                "guess_result",
                {
                    "correct": False,
                    "remaining": result["remaining"],
                    "wrong_language": result["wrong_language"],
                },
                to=room.code,
            )

    # ---- Reconnection: a dropped player keeps their slot for a grace period
    #      and resumes via rejoin_room (same room code + stable client token).
    GRACE_SECONDS = int(os.environ.get("WORDGUESS_RECONNECT_GRACE", "120"))
    grace_timers: dict[str, threading.Timer] = {}

    def _send_active_round(room, sid):
        round_ = room.round
        if not round_ or round_.status != "active":
            return
        guesser = room.players[round_.guesser_sid]
        base = {
            "target_lang": round_.target_lang,
            "guesses_remaining": MAX_GUESSES - round_.guesses_used,
            "scores": _scores_payload(room),
        }
        if sid == round_.guesser_sid:
            emit("round_started",
                 {**base, "role": "guesser", "guesser_native_lang": guesser.native_lang}, to=sid)
        elif sid == round_.prompter_sid:
            emit("round_started",
                 {**base, "role": "prompter",
                  "secret_word": round_.word["translations"][round_.target_lang]}, to=sid)

    def _expire(code, token):
        grace_timers.pop(token, None)
        room = registry.get(code)
        if room is None:
            return
        player = room.player_by_token(token)
        if player is None or player.connected:
            return  # already removed, or reconnected in time
        room.players.pop(player.sid, None)
        room.player_order = [s for s in room.player_order if s in room.players]
        if room.connected_count() == 0:
            registry.remove(code)
        else:
            socketio.emit("opponent_left", {}, to=code)

    @socketio.on("rejoin_room")
    def handle_rejoin(data):
        room = registry.get(data.get("code", ""))
        token = (data.get("token") or "").strip()
        if room is None or not token:
            emit("error", {"message": "Could not rejoin — the room is no longer available."})
            return
        player = room.reconnect(token, request.sid)
        if player is None:
            emit("error", {"message": "Could not rejoin this room."})
            return
        sid_to_room_code[request.sid] = room.code
        sio_join_room(room.code)
        timer = grace_timers.pop(token, None)
        if timer:
            timer.cancel()
        emit("joined", {"code": room.code, "sid": request.sid,
                        "players": _players_payload(room)}, to=request.sid)
        _send_active_round(room, request.sid)
        emit("partner_reconnected", {}, to=room.code, include_self=False)
        logger.info("room=%s reconnected name=%r", room.code, player.name)

    @socketio.on("disconnect")
    def handle_disconnect():
        code = sid_to_room_code.pop(request.sid, None)
        if not code:
            return
        room = registry.get(code)
        if room is None:
            return
        player = room.players.get(request.sid)
        if player is None:
            return
        player.connected = False
        logger.info("room=%s disconnected name=%r (grace %ss)", code, player.name, GRACE_SECONDS)
        emit("partner_disconnected", {}, to=code, include_self=False)
        if player.token:
            # Keep the slot for a grace period so they can rejoin the same game.
            t = threading.Timer(GRACE_SECONDS, _expire, args=(code, player.token))
            t.daemon = True
            grace_timers[player.token] = t
            t.start()
        else:
            room.players.pop(request.sid, None)
            room.player_order = [s for s in room.player_order if s in room.players]
            if room.connected_count() == 0:
                registry.remove(code)
            else:
                emit("opponent_left", {}, to=code)


def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.environ.get("FLASK_SECRET", "dev-secret")
    # Behind one reverse proxy (nginx on the public host, forwarding over the
    # tailnet). Trust its X-Forwarded-* so url_for(_external) builds https URLs
    # and secure cookies work.
    if os.environ.get("BUCHLING_BEHIND_PROXY"):
        app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)
    # Live-reload: re-render templates and re-serve static on every request when
    # WORDGUESS_RELOAD (or FLASK_DEBUG) is set, so edits show on refresh.
    if os.environ.get("WORDGUESS_RELOAD") or os.environ.get("FLASK_DEBUG"):
        app.config["TEMPLATES_AUTO_RELOAD"] = True
        app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0
    socketio = SocketIO(app, async_mode="threading", cors_allowed_origins="*")

    register_game(app, socketio)
    logger.info("wordguess ready")
    return app, socketio


app, socketio = create_app()

if __name__ == "__main__":
    debug = bool(os.environ.get("FLASK_DEBUG", False))
    # Auto-restart on code changes when reload is requested. Kept separate from
    # `debug` so the public container can watch files WITHOUT exposing the
    # interactive Werkzeug debugger.
    use_reloader = debug or bool(os.environ.get("WORDGUESS_RELOAD"))
    # Default port 5000 collides with macOS AirPlay Receiver on many Macs
    # (returns 403 instead of failing loudly) -- default to 5050 instead.
    port = int(os.environ.get("PORT", 5050))
    socketio.run(app, host="0.0.0.0", port=port, debug=debug,
                 use_reloader=use_reloader, allow_unsafe_werkzeug=True)

"""Minimal, vendored cookie-verify logic (shared with Buchling).

WordGuess is open to everyone -- no login, no database. The only reason it
reads a cookie at all is to *pre-fill* the player's name when they happen to
already be signed in to the sibling reader app (Buchling), which issues a
signed ``buchling`` cookie on the same parent domain.

This is a trimmed copy of just the verify path from Buchling's ``reader/auth``:
no GitHub OAuth, no allowlist, no password fallback -- only enough to read the
identity out of a validly-signed cookie. The signing secret (``FLASK_SECRET``)
and salt must match the issuer for verification to succeed; a cookie we can't
verify simply means "not signed in", so the name field is left blank.
"""

from itsdangerous import BadSignature, URLSafeTimedSerializer

COOKIE_NAME = "buchling"
_SALT = "buchling-auth-v1"
COOKIE_MAX_AGE = 60 * 60 * 24 * 30  # 30 days


def verify_cookie_value(secret: str, value: str) -> str:
    """Return the signed-in identity (the ``u`` field) if the cookie is valid,
    else an empty string. Any decode/verify failure means "not signed in"."""
    if not value:
        return ""
    try:
        data = URLSafeTimedSerializer(secret, salt=_SALT).loads(
            value, max_age=COOKIE_MAX_AGE)
    except (BadSignature, Exception):  # noqa: BLE001 -- any failure = not authed
        return ""
    return str((data or {}).get("u") or "").strip().lower()

"""Operator accounts and desk sessions. Citizens still have no login."""

from __future__ import annotations

import hashlib
import hmac
import json
import re
import secrets
import threading
import time
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Optional

from pydantic import BaseModel, Field

from app.config import settings

_USERNAME = re.compile(r"^[a-z][a-z0-9-]{2,31}$")
_PBKDF2_ROUNDS = 210_000
_SESSION_PREFIX = "rlh1."
_DUMMY_HASH = ""


class OperatorPublic(BaseModel):
    operator_id: str
    username: str
    display_name: str
    role: str
    active: bool
    created_at: str
    last_login_at: Optional[str] = None


class OperatorRecord(OperatorPublic):
    password_hash: str


class OperatorSession(BaseModel):
    token_hash: str
    operator_id: str
    created_at: str
    expires_at: str


class LoginBody(BaseModel):
    username: str = Field(min_length=3, max_length=32)
    password: str = Field(min_length=1, max_length=200)


class CreateOperatorBody(BaseModel):
    username: str = Field(min_length=3, max_length=32)
    display_name: str = Field(min_length=2, max_length=80)
    password: str = Field(min_length=10, max_length=200)
    role: str = Field(pattern="^(owner|moderator)$")


class PatchOperatorBody(BaseModel):
    display_name: Optional[str] = Field(default=None, min_length=2, max_length=80)
    role: Optional[str] = Field(default=None, pattern="^(owner|moderator)$")
    active: Optional[bool] = None
    password: Optional[str] = Field(default=None, min_length=10, max_length=200)


class PasswordChangeBody(BaseModel):
    current_password: str = Field(min_length=1, max_length=200)
    new_password: str = Field(min_length=10, max_length=200)


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def _iso(dt: datetime) -> str:
    return dt.isoformat()


def hash_password(password: str, salt: Optional[bytes] = None) -> str:
    salt_bytes = salt or secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt_bytes, _PBKDF2_ROUNDS)
    return f"pbkdf2_sha256${_PBKDF2_ROUNDS}${salt_bytes.hex()}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        scheme, rounds, salt_hex, digest_hex = stored.split("$", 3)
    except ValueError:
        return False
    if scheme != "pbkdf2_sha256":
        return False
    candidate = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        bytes.fromhex(salt_hex),
        int(rounds),
    )
    return hmac.compare_digest(candidate.hex(), digest_hex)


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def public_operator(record: OperatorRecord) -> dict:
    return OperatorPublic(**record.model_dump()).model_dump()


class OperatorStore:
    def __init__(self, data_dir: str | None = None) -> None:
        self._dir = Path(data_dir or settings.data_dir)
        self._dir.mkdir(parents=True, exist_ok=True)
        self._users = self._dir / "operators.json"
        self._sessions = self._dir / "operator_sessions.json"
        self._lock = threading.Lock()
        self._failures: dict[str, list[float]] = {}
        self._ensure_bootstrap()

    def _read(self, path: Path) -> list[dict[str, Any]]:
        if not path.exists():
            return []
        try:
            payload = json.loads(path.read_text(encoding="utf-8"))
            return payload if isinstance(payload, list) else []
        except Exception:
            return []

    def _write(self, path: Path, payload: list[dict[str, Any]]) -> None:
        temporary = path.with_suffix(path.suffix + ".tmp")
        temporary.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
        temporary.replace(path)

    def _load_users(self) -> list[OperatorRecord]:
        return [OperatorRecord(**item) for item in self._read(self._users)]

    def _save_users(self, users: list[OperatorRecord]) -> None:
        self._write(self._users, [item.model_dump() for item in users])

    def _load_sessions(self) -> list[OperatorSession]:
        now = _utcnow()
        kept: list[OperatorSession] = []
        for item in self._read(self._sessions):
            session = OperatorSession(**item)
            if datetime.fromisoformat(session.expires_at) > now:
                kept.append(session)
        return kept

    def _save_sessions(self, sessions: list[OperatorSession]) -> None:
        self._write(self._sessions, [item.model_dump() for item in sessions])

    def _ensure_bootstrap(self) -> None:
        with self._lock:
            users = self._load_users()
            if users:
                return
            username = settings.admin_bootstrap_username.strip().lower()
            password = settings.admin_bootstrap_password
            if not _USERNAME.match(username) or len(password) < 10:
                return
            owner = OperatorRecord(
                operator_id=f"op-{uuid.uuid4().hex[:10]}",
                username=username,
                display_name="Desk owner",
                role="owner",
                active=True,
                created_at=_iso(_utcnow()),
                last_login_at=None,
                password_hash=hash_password(password),
            )
            self._save_users([owner])
            self._save_sessions([])

    def login_allowed(self, ip: str) -> bool:
        now = time.monotonic()
        recent = [stamp for stamp in self._failures.get(ip, []) if now - stamp < 600]
        self._failures[ip] = recent
        return len(recent) < 8

    def note_login_failure(self, ip: str) -> None:
        self._failures.setdefault(ip, []).append(time.monotonic())

    def authenticate(self, username: str, password: str) -> Optional[OperatorRecord]:
        global _DUMMY_HASH
        if not _DUMMY_HASH:
            _DUMMY_HASH = hash_password("not-a-real-password")
        key = username.strip().lower()
        with self._lock:
            users = self._load_users()
            match = next((item for item in users if item.username == key), None)
            stored = match.password_hash if match else _DUMMY_HASH
            ok = verify_password(password, stored)
            if not match or not match.active or not ok:
                return None
            match.last_login_at = _iso(_utcnow())
            self._save_users(users)
            return match

    def issue_session(self, operator: OperatorRecord) -> str:
        token = _SESSION_PREFIX + secrets.token_urlsafe(32)
        session = OperatorSession(
            token_hash=_hash_token(token),
            operator_id=operator.operator_id,
            created_at=_iso(_utcnow()),
            expires_at=_iso(_utcnow() + timedelta(hours=settings.admin_session_hours)),
        )
        with self._lock:
            sessions = self._load_sessions()
            sessions.append(session)
            self._save_sessions(sessions)
        return token

    def resolve(self, token: str) -> Optional[OperatorRecord]:
        if not token or not token.startswith(_SESSION_PREFIX):
            return None
        digest = _hash_token(token)
        with self._lock:
            sessions = self._load_sessions()
            session = next((item for item in sessions if hmac.compare_digest(item.token_hash, digest)), None)
            if not session:
                return None
            users = self._load_users()
            operator = next((item for item in users if item.operator_id == session.operator_id), None)
            if not operator or not operator.active:
                return None
            return operator

    def revoke(self, token: str) -> None:
        digest = _hash_token(token)
        with self._lock:
            sessions = [item for item in self._load_sessions() if item.token_hash != digest]
            self._save_sessions(sessions)

    def revoke_operator_sessions(self, operator_id: str) -> None:
        with self._lock:
            sessions = [item for item in self._load_sessions() if item.operator_id != operator_id]
            self._save_sessions(sessions)

    def list_operators(self) -> list[OperatorRecord]:
        with self._lock:
            return self._load_users()

    def get(self, operator_id: str) -> Optional[OperatorRecord]:
        with self._lock:
            return next((item for item in self._load_users() if item.operator_id == operator_id), None)

    def create(self, body: CreateOperatorBody) -> OperatorRecord:
        username = body.username.strip().lower()
        if not _USERNAME.match(username):
            raise ValueError("Username must be lowercase letters, numbers, and hyphens.")
        with self._lock:
            users = self._load_users()
            if any(item.username == username for item in users):
                raise ValueError("That username is already taken.")
            record = OperatorRecord(
                operator_id=f"op-{uuid.uuid4().hex[:10]}",
                username=username,
                display_name=body.display_name.strip(),
                role=body.role,
                active=True,
                created_at=_iso(_utcnow()),
                last_login_at=None,
                password_hash=hash_password(body.password),
            )
            users.append(record)
            self._save_users(users)
            return record

    def patch(self, operator_id: str, body: PatchOperatorBody) -> OperatorRecord:
        with self._lock:
            users = self._load_users()
            record = next((item for item in users if item.operator_id == operator_id), None)
            if not record:
                raise KeyError(operator_id)
            if body.display_name is not None:
                record.display_name = body.display_name.strip()
            if body.role is not None:
                if record.role == "owner" and body.role != "owner":
                    owners = [item for item in users if item.role == "owner" and item.active]
                    if len(owners) <= 1:
                        raise ValueError("Keep at least one active owner.")
                record.role = body.role
            if body.active is not None:
                if record.role == "owner" and record.active and not body.active:
                    owners = [item for item in users if item.role == "owner" and item.active]
                    if len(owners) <= 1:
                        raise ValueError("Keep at least one active owner.")
                record.active = body.active
            if body.password:
                record.password_hash = hash_password(body.password)
            self._save_users(users)
            return record

    def change_password(self, operator_id: str, current_password: str, new_password: str) -> None:
        with self._lock:
            users = self._load_users()
            record = next((item for item in users if item.operator_id == operator_id), None)
            if not record or not verify_password(current_password, record.password_hash):
                raise ValueError("Current password is wrong.")
            record.password_hash = hash_password(new_password)
            self._save_users(users)


operators = OperatorStore()

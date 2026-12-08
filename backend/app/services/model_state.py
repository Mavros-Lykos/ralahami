"""SQLite cache and cooldowns shared by every worker that uses this data directory."""

import pickle
import sqlite3
import threading
import time
from pathlib import Path

from app.config import settings

_CACHE_LIMIT = 200


class ModelState:
    def __init__(self, path: Path) -> None:
        self.path = path
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        with self._connect() as conn:
            conn.execute(
                "CREATE TABLE IF NOT EXISTS cache ("
                "key TEXT PRIMARY KEY, expires_at REAL, last_used REAL, payload BLOB)"
            )
            conn.execute(
                "CREATE TABLE IF NOT EXISTS cooldowns (model TEXT PRIMARY KEY, expires_at REAL)"
            )
            conn.execute(
                "CREATE TABLE IF NOT EXISTS counters (name TEXT PRIMARY KEY, value INTEGER NOT NULL)"
            )

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.path, timeout=5)
        conn.execute("PRAGMA journal_mode=WAL")
        return conn

    def get_cache(self, key: str) -> object | None:
        now = time.time()
        with self._lock, self._connect() as conn:
            row = conn.execute(
                "SELECT expires_at, payload FROM cache WHERE key = ?",
                (key,),
            ).fetchone()
            if row is None:
                return None
            if row[0] <= now:
                conn.execute("DELETE FROM cache WHERE key = ?", (key,))
                return None
            conn.execute("UPDATE cache SET last_used = ? WHERE key = ?", (now, key))
            return pickle.loads(row[1])

    def set_cache(self, key: str, value: object, ttl_seconds: int) -> None:
        now = time.time()
        payload = pickle.dumps(value, protocol=pickle.HIGHEST_PROTOCOL)
        with self._lock, self._connect() as conn:
            conn.execute(
                "INSERT INTO cache (key, expires_at, last_used, payload) VALUES (?, ?, ?, ?) "
                "ON CONFLICT(key) DO UPDATE SET expires_at = excluded.expires_at, "
                "last_used = excluded.last_used, payload = excluded.payload",
                (key, now + ttl_seconds, now, payload),
            )
            extra = conn.execute("SELECT COUNT(*) FROM cache").fetchone()[0] - _CACHE_LIMIT
            if extra > 0:
                conn.execute(
                    "DELETE FROM cache WHERE key IN ("
                    "SELECT key FROM cache ORDER BY last_used ASC LIMIT ?)",
                    (extra,),
                )

    def cache_count(self) -> int:
        now = time.time()
        with self._lock, self._connect() as conn:
            conn.execute("DELETE FROM cache WHERE expires_at <= ?", (now,))
            row = conn.execute("SELECT COUNT(*) FROM cache").fetchone()
            return int(row[0])

    def cool_model(self, model_name: str, seconds: int) -> None:
        with self._lock, self._connect() as conn:
            conn.execute(
                "INSERT INTO cooldowns (model, expires_at) VALUES (?, ?) "
                "ON CONFLICT(model) DO UPDATE SET expires_at = excluded.expires_at",
                (model_name, time.time() + seconds),
            )

    def active_cooldowns(self) -> dict[str, float]:
        now = time.time()
        with self._lock, self._connect() as conn:
            conn.execute("DELETE FROM cooldowns WHERE expires_at <= ?", (now,))
            rows = conn.execute("SELECT model, expires_at FROM cooldowns").fetchall()
        return {model: round(expires_at - now, 1) for model, expires_at in rows}

    def add_counter(self, name: str, amount: int = 1) -> None:
        with self._lock, self._connect() as conn:
            conn.execute(
                "INSERT INTO counters (name, value) VALUES (?, ?) "
                "ON CONFLICT(name) DO UPDATE SET value = value + excluded.value",
                (name, amount),
            )

    def counters(self) -> dict[str, int]:
        with self._lock, self._connect() as conn:
            rows = conn.execute("SELECT name, value FROM counters").fetchall()
        return {name: int(value) for name, value in rows}


def default_state_path() -> Path:
    return Path(settings.data_dir) / "model_state.sqlite"

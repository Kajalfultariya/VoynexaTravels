import time
from fastapi import HTTPException

# Kept in memory: each server instance counts separately, and a restart clears it
_hits: dict[str, list[float]] = {}

def limit(key: str, most: int, seconds: int = 600):
    now = time.time()
    recent = [t for t in _hits.get(key, []) if now - t < seconds]
    if len(recent) >= most:
        raise HTTPException(429, "Too many attempts. Please try again in a few minutes.")
    _hits[key] = recent + [now]

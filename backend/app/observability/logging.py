"""Request metadata only. Never log questions, document text, tokens or URL queries."""
import json
import logging
from datetime import datetime, timezone

logger = logging.getLogger("feedforward")
logger.setLevel(logging.INFO)
if not logger.handlers:
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter("%(message)s"))
    logger.addHandler(handler)
logger.propagate = False

def log_event(event: str, **fields):
    logger.info(json.dumps({"timestamp": datetime.now(timezone.utc).isoformat(), "event": event, **fields}))

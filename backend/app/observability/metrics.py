"""Thread-safe, process-lifetime counters. Never retain prompts or document IDs."""
from collections import Counter
from datetime import datetime, timezone
from threading import Lock

from app.models.contracts import MetricsResponse


class Metrics:
    def __init__(self):
        self.lock = Lock()
        self.reset()

    def reset(self):
        with self.lock:
            self.started = datetime.now(timezone.utc)
            self.counts = Counter()
            self.usage = Counter()
            self.usage_available = False
            self.feed_ms = 0.0
            self.model_ms = 0.0

    def increment(self, name, amount=1):
        with self.lock:
            self.counts[name] += amount

    def request(self, path, status, duration_ms):
        with self.lock:
            if path == '/api/feed':
                self.counts['feed_requests'] += 1
                self.feed_ms += duration_ms
            if status >= 500:
                self.counts['api_errors'] += 1

    def model(self, provider, model, duration_ms, usage):
        with self.lock:
            self.counts['model_calls'] += 1
            self.model_ms += duration_ms
            if usage:
                self.usage_available = True
                for key, value in usage.items():
                    if isinstance(value, int) and not isinstance(value, bool) and value >= 0:
                        self.usage[f'{provider}/{model}/{key}'] += value

    def snapshot(self):
        with self.lock:
            c = self.counts
            terminal = c['succeeded_jobs'] + c['failed_jobs']
            return MetricsResponse(
                collected_at=datetime.now(timezone.utc), window_started_at=self.started,
                sources_fetched=c['sources_fetched'], processing_jobs=c['processing_jobs'],
                job_success_rate=c['succeeded_jobs'] / terminal if terminal else None,
                failed_jobs=c['failed_jobs'],
                average_generation_ms=self.model_ms / c['model_calls'] if c['model_calls'] else None,
                average_feed_latency_ms=self.feed_ms / c['feed_requests'] if c['feed_requests'] else None,
                validation_failures=c['validation_failures'], api_errors=c['api_errors'],
                documents_processed=c['documents_processed'],
                model_usage=dict(self.usage) if self.usage_available else None,
            )


metrics = Metrics()

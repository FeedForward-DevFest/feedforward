"""Structured model provider boundary. Source text is always untrusted data."""
from __future__ import annotations
from dataclasses import dataclass
import json
import os
from time import perf_counter
from typing import Protocol, TypeVar
import httpx
from pydantic import BaseModel
from app.observability.metrics import metrics

T = TypeVar('T', bound=BaseModel)

@dataclass(frozen=True)
class ProviderResult:
    value: BaseModel
    provider: str
    model: str
    duration_ms: float
    usage: dict[str, int] | None

class Provider(Protocol):
    name: str
    model: str
    def generate(self, *, system: str, prompt: str, schema: type[T]) -> ProviderResult: ...

class OllamaProvider:
    name = 'ollama'

    def __init__(self, base_url: str | None = None, model: str | None = None):
        self.base_url = (base_url or os.getenv('OLLAMA_BASE_URL', 'http://127.0.0.1:11434')).rstrip('/')
        self.model = model or os.getenv('OLLAMA_MODEL', 'gemma3:1b')

    def generate(self, *, system: str, prompt: str, schema: type[T]) -> ProviderResult:
        started = perf_counter()
        payload = {'model': self.model, 'stream': False,
                   'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': prompt}],
                   'format': schema.model_json_schema(),
                   'options': {'temperature': 0, 'seed': 7, 'num_ctx': 8192}}
        try:
            response = httpx.post(self.base_url + '/api/chat', json=payload, timeout=180)
            response.raise_for_status()
            raw = response.json()
            value = schema.model_validate(json.loads(raw['message']['content']))
        except (httpx.HTTPError, KeyError, ValueError, json.JSONDecodeError) as exc:
            raise RuntimeError('ollama_generation_failed') from exc
        usage = {k: raw[k] for k in ('prompt_eval_count', 'eval_count') if isinstance(raw.get(k), int)} or None
        duration = round((perf_counter()-started)*1000, 2)
        metrics.model(self.name, self.model, duration, usage)
        return ProviderResult(value=value, provider=self.name, model=self.model, duration_ms=duration, usage=usage)


class NavigatorProvider:
    """UF Toolkit chat completions; schema validation remains mandatory locally."""
    name = 'navigator'

    def __init__(self):
        self.base_url = os.getenv('NAVIGATOR_BASE_URL', 'https://api.ai.it.ufl.edu/v1').rstrip('/')
        self.model = os.getenv('NAVIGATOR_MODEL', 'gemma-4-31b-it')

    def generate(self, *, system: str, prompt: str, schema: type[T]) -> ProviderResult:
        key = os.getenv('NAVIGATOR_TOOLKIT_API_KEY')
        if not key:
            raise RuntimeError('navigator_not_configured')
        if not self.base_url.startswith('https://'):
            raise RuntimeError('navigator_generation_failed')
        started = perf_counter()
        # UF documents chat completions. Avoid assuming model-specific JSON-schema support.
        payload = {'model': self.model, 'stream': False, 'temperature': 0,
                   'messages': [{'role': 'system', 'content': system + '\nReturn only JSON conforming to this JSON Schema:\n' + json.dumps(schema.model_json_schema())},
                                {'role': 'user', 'content': prompt}]}
        try:
            response = httpx.post(self.base_url + '/chat/completions', json=payload,
                                  headers={'Authorization': 'Bearer ' + key}, timeout=180)
            response.raise_for_status()
            raw = response.json()
            if raw['choices'][0].get('finish_reason') != 'stop':
                raise ValueError('incomplete response')
            value = schema.model_validate_json(raw['choices'][0]['message']['content'])
        except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError) as exc:
            raise RuntimeError('navigator_generation_failed') from exc
        usage = {k: v for k, v in (raw.get('usage') or {}).items()
                 if isinstance(v, int) and not isinstance(v, bool) and v >= 0} or None
        duration = round((perf_counter()-started)*1000, 2)
        metrics.model(self.name, self.model, duration, usage)
        return ProviderResult(value, self.name, self.model, duration, usage)


def get_provider() -> Provider:
    name = os.getenv('AI_PROVIDER', 'ollama')
    if name == 'navigator':
        return NavigatorProvider()
    if name == 'ollama':
        return OllamaProvider()
    raise RuntimeError('unknown_ai_provider')

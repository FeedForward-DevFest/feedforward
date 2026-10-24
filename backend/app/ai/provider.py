"""Structured model provider boundary. Source text is always untrusted data."""
from __future__ import annotations
from dataclasses import dataclass
import json
import os
from time import perf_counter
from typing import Protocol, TypeVar
import httpx
from pydantic import BaseModel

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
        return ProviderResult(value=value, provider=self.name, model=self.model,
                              duration_ms=round((perf_counter()-started)*1000, 2), usage=usage)

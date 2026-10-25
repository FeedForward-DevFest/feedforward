"""Small, consent-aware official RSS connector for the supplied candidate catalog.

The CSV is untrusted input, not a crawl authorization. Only the two feeds checked
against publisher pages and robots rules are fetched; all other rows stay visible
as candidates for subsequent review.
"""
import csv
from datetime import datetime
from email.utils import parsedate_to_datetime
from functools import lru_cache
from html import unescape
from pathlib import Path
import re
from time import monotonic
from urllib.parse import urlsplit
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree as ET

import httpx
from pydantic import ValidationError
from app.models.contracts import PrioritySource, SourcePreview, SourcePreviewResponse

CATALOG = Path(__file__).resolve().parents[3] / 'fixtures' / 'priority_sources.csv'
VERIFIED_FEEDS = {
    'Google Research': 'https://research.google/blog/rss/',
    'Cloudflare': 'https://blog.cloudflare.com/rss/',
}
USER_AGENT = 'FeedForwardResearchPreview/1.0'
MAX_BYTES = 2_000_000
_cache: dict[str, tuple[float, list[SourcePreview]]] = {}


def valid_https(url: str, host: str | None = None) -> bool:
    try:
        parsed = urlsplit(url)
        return (parsed.scheme == 'https' and bool(parsed.hostname) and not parsed.username
                and not parsed.password and parsed.port in (None, 443)
                and (host is None or parsed.hostname == host))
    except ValueError:
        return False


@lru_cache(maxsize=1)
def catalog() -> list[PrioritySource]:
    with CATALOG.open(newline='', encoding='utf-8-sig') as file:
        rows = list(csv.DictReader(file))
    sources = []
    seen = set()
    for row in rows:
        company, url, category = ((row.get(key) or '').strip() for key in ('company', 'content_url', 'category'))
        if not company or not category or not valid_https(url) or (company, url) in seen:
            continue
        seen.add((company, url))
        sources.append(PrioritySource(company=company, content_url=url, category=category,
                       status='verified_rss' if company in VERIFIED_FEEDS else 'candidate_unverified'))
    return sources


def plain(value: str) -> str:
    return re.sub(r'\s+', ' ', unescape(re.sub(r'<[^>]*>', ' ', value))).strip()[:700]


def parse_feed(xml: bytes, source: PrioritySource) -> list[SourcePreview]:
    root = ET.fromstring(xml)
    host = urlsplit(str(source.content_url)).hostname
    items = []
    for item in root.findall('./channel/item')[:12]:
        title = plain(item.findtext('title') or '')
        link = (item.findtext('link') or '').strip()
        if not title or not valid_https(link, host):
            continue
        description = plain(item.findtext('description') or '')
        if len(description) < 65:
            description = f'Official publisher feed preview · {description or source.category}. Open the original article for full context.'
        thumbnail = item.find('{http://search.yahoo.com/mrss/}thumbnail')
        media = item.find('{http://search.yahoo.com/mrss/}content')
        enclosure = item.find('enclosure')
        image = next((node.get('url') for node in (thumbnail, media, enclosure) if node is not None and node.get('url')), None)
        if image and (not valid_https(image) or urlsplit(image).hostname not in {host, 'storage.googleapis.com'}):
            image = None
        published = None
        try: published = parsedate_to_datetime(item.findtext('pubDate') or '').isoformat()
        except (ValueError, TypeError): pass
        items.append(SourcePreview(title=title, summary=description, url=link, image_url=image,
                                   published_at=published, company=source.company, category=source.category,
                                   provenance='official_rss'))
    return items


async def preview_sources() -> SourcePreviewResponse:
    sources = {source.company: source for source in catalog() if source.company in VERIFIED_FEEDS}
    checked, unavailable, items = [], [], []
    async with httpx.AsyncClient(timeout=8, follow_redirects=False,
                                 headers={'User-Agent': USER_AGENT, 'Accept': 'application/rss+xml, application/xml, text/plain'}) as client:
        for company, feed_url in VERIFIED_FEEDS.items():
            source = sources.get(company)
            if not source or urlsplit(feed_url).hostname != urlsplit(str(source.content_url)).hostname:
                unavailable.append(company)
                continue
            cached = _cache.get(company)
            if cached and cached[0] > monotonic():
                checked.append(company); items.extend(cached[1]); continue
            host = urlsplit(feed_url).hostname
            try:
                robots = await client.get(f'https://{host}/robots.txt')
                if robots.status_code != 200 or len(robots.content) > 100_000:
                    raise ValueError('robots unavailable')
                rules = RobotFileParser(); rules.parse(robots.text.splitlines())
                if not rules.can_fetch(USER_AGENT, feed_url):
                    raise ValueError('robots disallows feed')
                response = await client.get(feed_url)
                if response.status_code != 200 or len(response.content) > MAX_BYTES:
                    raise ValueError('feed unavailable or too large')
                parsed = parse_feed(response.content, source)
                if not parsed: raise ValueError('no valid items')
                _cache[company] = (monotonic() + 900, parsed)
                checked.append(company); items.extend(parsed)
            except (httpx.HTTPError, ET.ParseError, ValidationError, ValueError, UnicodeError):
                unavailable.append(company)
    items.sort(key=lambda item: item.published_at or datetime.min.isoformat(), reverse=True)
    return SourcePreviewResponse(items=items[:16], sources_checked=checked,
                                 sources_unavailable=unavailable, data_mode='live_rss')

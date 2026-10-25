"""Approved arXiv Atom metadata connector; no arbitrary URL retrieval."""
import ipaddress
import socket
import xml.etree.ElementTree as ET
import httpx
from datetime import date
from hashlib import sha256
from app.models.contracts import Document
from app.ingestion.keywords import extract_keywords

def retrieve(topic):
    host = 'export.arxiv.org'
    if any(not ipaddress.ip_address(a[4][0]).is_global for a in socket.getaddrinfo(host, 443)):
        raise ValueError('unsafe_source')
    with httpx.Client(timeout=15, follow_redirects=False) as client:
        with client.stream('GET', 'https://export.arxiv.org/api/query', params={'search_query': 'all:' + topic, 'max_results': 1}) as response:
            response.raise_for_status()
            data = bytearray()
            for chunk in response.iter_bytes():
                data.extend(chunk)
                if len(data) > 1048576:
                    raise ValueError('source_too_large')
    if b'<!DOCTYPE' in data or b'<!ENTITY' in data:
        raise ValueError('invalid_source')
    ns = {'a': 'http://www.w3.org/2005/Atom'}
    entry = ET.fromstring(data).find('a:entry', ns)
    if entry is None:
        raise ValueError('paper_not_found')
    def field(name):
        return ' '.join((entry.findtext('a:'+name, '', ns)).split())
    url = field('id').replace('http:', 'https:')
    if not url.startswith('https://arxiv.org/abs/'):
        raise ValueError('invalid_source')
    title, abstract = field('title'), field('summary')
    return Document(id='doc-'+sha256(url.encode()).hexdigest(), title=title,
        authors=[e.findtext('a:name', 'Unknown', ns) for e in entry.findall('a:author', ns)],
        published_at=date.fromisoformat(field('published')[:10]), publication='arXiv', original_url=url,
        visibility='private', sections=[dict(section_id='abstract', heading='Abstract', text=abstract, source_references=['arxiv'])],
        key_findings=[], important_numbers=[], summary_variants=[], limitations=['Metadata and abstract only; external text is untrusted. No model generation.'],
        source_references=[dict(source_id='arxiv', title=title, url=url, locator='arXiv metadata abstract')],
        generation=dict(provider='manual', model=None, generated_at=None, is_fixture=False),
        keywords=extract_keywords(title, [{'text': abstract}]))

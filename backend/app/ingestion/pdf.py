"""Bounded, extractive normalization. Document text is untrusted data."""
from datetime import date
from hashlib import sha256
import pymupdf
from app.models.contracts import Document
from app.ingestion.keywords import extract_keywords

MAX_BYTES = 10 * 1024 * 1024

def normalize_pdf(data: bytes) -> Document:
    if len(data) > MAX_BYTES:
        raise ValueError('pdf_too_large')
    if not data.startswith(b'%PDF-'):
        raise ValueError('invalid_pdf')
    try:
        pdf = pymupdf.open(stream=data, filetype='pdf')
    except Exception as exc:
        raise ValueError('invalid_pdf') from exc
    with pdf:
        if pdf.needs_pass:
            raise ValueError('encrypted_pdf')
        if not 0 < len(pdf) <= 200:
            raise ValueError('page_limit')
        sections = []
        total = 0
        for i, page in enumerate(pdf):
            text = page.get_text().strip()
            total += len(text)
            if total > 500000:
                raise ValueError('text_limit')
            for start in range(0, len(text), 20000):
                sections.append(dict(section_id=f'page-{i+1}-{start}', heading=f'Page {i+1}',
                                     text=text[start:start+20000], source_references=['source-pdf']))
        if not sections:
            raise ValueError('scanned_or_empty_pdf')
        digest = sha256(data).hexdigest()
        return Document(id='doc-'+digest, title=(pdf.metadata.get('title') or 'Uploaded PDF')[:20000],
            authors=[(pdf.metadata.get('author') or 'Unknown author')[:20000]],
            published_at=date.today(), publication='Private upload; date is ingestion date',
            original_url='https://example.invalid/private-upload', visibility='private', sections=sections,
            key_findings=[], important_numbers=[], summary_variants=[],
            limitations=['Extracted text only; no generated summary, OCR, or verified publication metadata.'],
            source_references=[dict(source_id='source-pdf', title='Uploaded PDF',
                url='https://example.invalid/private-upload', locator='Page headings identify original PDF pages')],
            generation=dict(provider='manual', model=None, generated_at=None, is_fixture=False),
            keywords=extract_keywords((pdf.metadata.get('title') or ''), sections))

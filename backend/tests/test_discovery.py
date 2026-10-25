"""CSV candidate handling and source-only verified RSS previews."""
from fastapi.testclient import TestClient
from app.main import app
from app.services.discovery import catalog, parse_feed, valid_https


def test_priority_catalog_is_candidate_only_except_checked_feeds():
    sources = catalog()
    assert len(sources) >= 160
    assert {source.company for source in sources if source.status == 'verified_rss'} == {'Google Research', 'Cloudflare'}
    assert all(str(source.content_url).startswith('https://') for source in sources)
    with TestClient(app) as client:
        response = client.get('/api/source-catalog')
        assert response.status_code == 200
        assert response.json()['total'] == len(sources)


def test_rss_parser_keeps_only_same_publisher_links_and_label():
    source = next(source for source in catalog() if source.company == 'Google Research')
    xml = b'''<rss xmlns:media="http://search.yahoo.com/mrss/"><channel>
      <item><title>Learning from science</title><link>https://research.google/blog/learning/</link>
        <description>Research</description><pubDate>Fri, 23 Oct 2026 18:51:33 +0000</pubDate>
        <media:thumbnail url="https://storage.googleapis.com/example/image.png"/></item>
      <item><title>Redirect trap</title><link>https://example.invalid/steal</link></item>
    </channel></rss>'''
    items = parse_feed(xml, source)
    assert len(items) == 1
    assert items[0].provenance == 'official_rss'
    assert 'Open the original article' in items[0].summary
    assert str(items[0].image_url) == 'https://storage.googleapis.com/example/image.png'
    assert not valid_https('http://research.google/blog/learning/')
    assert not valid_https('https://research.google.evil.test/article', 'research.google')

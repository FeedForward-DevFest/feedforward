import json
from pathlib import Path
from app.models.contracts import Document, Post, FeedResponse, Mode

FIXTURE_PATH = Path(__file__).resolve().parents[3] / "fixtures" / "sample_posts.json"
# app/services/feed.py -> backend at parents[2], repository at parents[3]

def load_posts() -> list[Post]:
    posts = [Post.model_validate(item) for item in json.loads(FIXTURE_PATH.read_text())]
    if len({p.id for p in posts}) != len(posts):
        raise ValueError("Post IDs must be unique")
    return sorted(posts, key=lambda p: (p.published_at, p.id), reverse=True)

def load_documents() -> dict[str, Document]:
    root = FIXTURE_PATH.parent
    records = [json.loads((root / 'sample_paper.json').read_text())]
    records += json.loads((root / 'sample_additional_documents.json').read_text())
    documents = [Document.model_validate(record) for record in records]
    if len({d.id for d in documents}) != len(documents):
        raise ValueError('Document IDs must be unique')
    return {d.id: d for d in documents}

def get_feed(posts: list[Post], mode: Mode, topic: str | None, limit: int, offset: int) -> FeedResponse:
    filtered = [post for post in posts if post.mode == mode and (topic is None or topic in post.topic_ids)]
    next_offset = offset + limit if offset + limit < len(filtered) else None
    return FeedResponse(items=filtered[offset:offset+limit], total=len(filtered), limit=limit,
                        offset=offset, next_offset=next_offset, data_mode="fixtures")

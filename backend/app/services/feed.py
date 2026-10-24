import json
from pathlib import Path
from app.models.contracts import Post, FeedResponse, Mode

FIXTURE_PATH = Path(__file__).resolve().parents[3] / "fixtures" / "sample_posts.json"
# app/services/feed.py -> backend at parents[2], repository at parents[3]

def load_posts() -> list[Post]:
    posts = [Post.model_validate(item) for item in json.loads(FIXTURE_PATH.read_text())]
    if len({p.id for p in posts}) != len(posts):
        raise ValueError("Post IDs must be unique")
    return sorted(posts, key=lambda p: (p.published_at, p.id), reverse=True)

def get_feed(posts: list[Post], mode: Mode, topic: str | None, limit: int, offset: int) -> FeedResponse:
    filtered = [post for post in posts if post.mode == mode and (topic is None or topic in post.topic_ids)]
    next_offset = offset + limit if offset + limit < len(filtered) else None
    return FeedResponse(items=filtered[offset:offset+limit], total=len(filtered), limit=limit,
                        offset=offset, next_offset=next_offset, data_mode="fixtures")

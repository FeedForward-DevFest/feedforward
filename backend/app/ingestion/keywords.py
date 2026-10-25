"""Deterministic, source-only topic terms for owner-scoped discovery."""
from collections import Counter
import re

STOP = set('''about above after again against all almost along also among and any are available because been before being below between both but can cannot could did does doing down during each few for from further had has have having here how into its just like more most much must need nor not now off once only other our out over own same should some source such than that the their them there these they this those through too under until very was were what when where which while who why will with would you your abstract introduction conclusion results study studies paper presents using used based different new first show shows found within among around across often many one two three data information analysis method methods research figure table authors university affect'''.split())

def extract_keywords(title: str, sections: list, limit: int = 10) -> list[str]:
    """Rank recurring content terms; only extracted words, never invented topics."""
    text = ' '.join(section['text'] if isinstance(section, dict) else section.text for section in sections)[:80000]
    def words(value):
        return [w for w in re.findall(r"[a-z][a-z0-9-]{2,}", value.casefold()) if w not in STOP and not w.isdigit()]
    body = words(text)
    title_words = words(title)
    counts = Counter(body)
    for word in title_words:
        counts[word] += 6
    return [word for word, _ in sorted(counts.items(), key=lambda item: (-item[1], item[0]))[:limit]]

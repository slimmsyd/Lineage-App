"""
Reddit pain-point scraper for Kinnected Workstream 1 falsification.
Pulls top posts + top comments from subs where families discuss post-loss tasks.
Uses Scrapling's StealthyFetcher to bypass Reddit's bot detection.

Output: one JSON file per sub + a flat all-quotes.json with cross-cutting samples.
"""
import json
import time
import sys
from pathlib import Path
from scrapling.fetchers import StealthyFetcher

OUT = Path(__file__).parent
OUT.mkdir(exist_ok=True)

# Subs + per-sub search queries. We use old.reddit.com JSON endpoints which return
# structured data. StealthyFetcher rotates UA + handles bot detection.
TARGETS = [
    # (sub, kind, query_or_sort, time_filter, limit)
    ("widowers",        "top",    None,                                          "year", 50),
    ("widowed",         "top",    None,                                          "year", 50),
    ("GriefSupport",    "top",    None,                                          "year", 50),
    ("EstateExecutor",  "top",    None,                                          "all",  50),
    ("personalfinance", "search", "executor parent died OR settle estate",       "year", 50),
    ("legaladvice",     "search", "parent died will OR probate OR executor",     "year", 50),
    ("AskOldPeople",    "search", "after my parent died OR things I wish I knew", "all",  25),
]

# How many top comments per post we'll also fetch
COMMENTS_PER_POST = 5
# How many top posts per sub we'll dive into for comments
POSTS_FOR_COMMENTS = 8

def fetch_json(url: str):
    """Use StealthyFetcher to GET a Reddit JSON URL and parse it."""
    print(f"  GET {url}", file=sys.stderr)
    page = StealthyFetcher.fetch(url, headless=True, network_idle=True)
    if page.status != 200:
        print(f"    !! status {page.status}", file=sys.stderr)
        return None
    try:
        return json.loads(page.body)
    except Exception as e:
        # Reddit sometimes wraps JSON inside a <pre> tag when stealth UA hits
        # the HTML route. Try the parser fallback.
        text = page.get_all_text() if hasattr(page, "get_all_text") else page.body
        try:
            return json.loads(text)
        except Exception:
            print(f"    !! parse error: {e}", file=sys.stderr)
            return None

def collect_listing(sub, kind, query, time_filter, limit):
    """Fetch one Reddit listing (top of sub OR search results) and return list of post dicts."""
    if kind == "top":
        url = f"https://old.reddit.com/r/{sub}/top.json?t={time_filter}&limit={limit}"
    else:  # search
        from urllib.parse import quote
        q = quote(query)
        url = f"https://old.reddit.com/r/{sub}/search.json?q={q}&restrict_sr=1&t={time_filter}&limit={limit}&sort=top"

    data = fetch_json(url)
    if not data or "data" not in data:
        return []

    posts = []
    for child in data["data"].get("children", []):
        d = child.get("data", {})
        posts.append({
            "id": d.get("id"),
            "title": d.get("title"),
            "selftext": d.get("selftext", ""),
            "permalink": f"https://old.reddit.com{d.get('permalink', '')}",
            "score": d.get("score"),
            "num_comments": d.get("num_comments"),
            "created_utc": d.get("created_utc"),
            "author": d.get("author"),
            "subreddit": d.get("subreddit"),
        })
    return posts

def collect_comments(post):
    """Fetch top N comments for a post."""
    url = f"https://old.reddit.com{post['permalink'].replace('https://old.reddit.com', '')}.json?limit={COMMENTS_PER_POST}&sort=top"
    if not url.startswith("https://"):
        url = f"https://old.reddit.com/r/{post['subreddit']}/comments/{post['id']}.json?limit={COMMENTS_PER_POST}&sort=top"
    data = fetch_json(url)
    if not data or len(data) < 2:
        return []
    comments = []
    for child in data[1].get("data", {}).get("children", []):
        c = child.get("data", {})
        if c.get("body") in (None, "[deleted]", "[removed]", ""):
            continue
        comments.append({
            "body": c.get("body"),
            "score": c.get("score"),
            "author": c.get("author"),
            "permalink": f"https://old.reddit.com{c.get('permalink', '')}",
        })
        if len(comments) >= COMMENTS_PER_POST:
            break
    return comments

def main():
    summary = {"subs": {}, "total_posts": 0, "total_comments": 0}
    all_quotes = []

    for sub, kind, query, time_filter, limit in TARGETS:
        print(f"\n=== r/{sub} ({kind}) ===", file=sys.stderr)
        posts = collect_listing(sub, kind, query, time_filter, limit)
        print(f"  -> {len(posts)} posts", file=sys.stderr)

        # Pull comments for the top N posts
        for i, p in enumerate(posts[:POSTS_FOR_COMMENTS]):
            time.sleep(2)  # be polite
            p["top_comments"] = collect_comments(p)
            print(f"  [{i+1}/{POSTS_FOR_COMMENTS}] {p['title'][:60]} -> {len(p['top_comments'])} comments", file=sys.stderr)

        out_file = OUT / f"r-{sub}.json"
        out_file.write_text(json.dumps(posts, indent=2))
        summary["subs"][sub] = {
            "posts": len(posts),
            "comments": sum(len(p.get("top_comments", [])) for p in posts),
            "file": str(out_file),
        }
        summary["total_posts"] += len(posts)
        summary["total_comments"] += summary["subs"][sub]["comments"]

        # Build flat quote list for synthesis convenience
        for p in posts:
            if p["selftext"] and len(p["selftext"]) > 100:
                all_quotes.append({
                    "type": "post",
                    "sub": sub,
                    "title": p["title"],
                    "score": p["score"],
                    "permalink": p["permalink"],
                    "text": p["selftext"][:2000],
                })
            for c in p.get("top_comments", []):
                if len(c["body"]) > 80:
                    all_quotes.append({
                        "type": "comment",
                        "sub": sub,
                        "score": c["score"],
                        "permalink": c["permalink"],
                        "text": c["body"][:1500],
                    })

        time.sleep(3)  # extra delay between subs

    (OUT / "all-quotes.json").write_text(json.dumps(all_quotes, indent=2))
    (OUT / "summary.json").write_text(json.dumps(summary, indent=2))
    print(f"\n=== DONE ===", file=sys.stderr)
    print(f"Total posts: {summary['total_posts']}, comments: {summary['total_comments']}", file=sys.stderr)
    print(f"Quotes file: {OUT/'all-quotes.json'}", file=sys.stderr)
    print(json.dumps(summary, indent=2))

if __name__ == "__main__":
    main()

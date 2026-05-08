"""
Reddit pain-point scraper via Pullpush (Pushshift archive successor).
No auth required; high-volume; resilient to Reddit's edge blocks.
Pulls top posts (by score) per sub + top comments on the most-engaged threads.
"""
import json
import time
import sys
import urllib.request
import urllib.parse
from pathlib import Path

OUT = Path(__file__).parent
OUT.mkdir(exist_ok=True)
BASE = "https://api.pullpush.io/reddit/search"

# Per-sub config: (sub, optional search query, min_score, n_posts)
TARGETS = [
    ("widowers",        None,                                                       5,  100),
    ("widowed",         None,                                                       5,  100),
    ("GriefSupport",    None,                                                       10, 100),
    ("EstateExecutor",  None,                                                       2,  100),
    ("personalfinance", "executor OR probate OR \"settle estate\" OR \"died\"",     20, 100),
    ("legaladvice",     "\"parent died\" OR probate OR executor OR \"will\"",       20, 100),
    ("AskOldPeople",    "\"after my parent died\" OR \"things I wish\"",            20, 50),
    ("estateplanning",  None,                                                       5,  50),
    ("AgingParents",    "died OR death OR estate",                                  5,  50),
]
COMMENTS_PER_POST = 5
POSTS_FOR_COMMENTS = 15  # per sub

UA = "kinnected-research/0.1 (academic study; contact noreply@example.com)"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read())

def fetch_submissions(sub, q, min_score, size):
    params = {
        "subreddit": sub,
        "size": size,
        "sort": "desc",
        "sort_type": "score",
    }
    if q:
        params["q"] = q
    if min_score:
        params["score"] = f">{min_score}"
    url = f"{BASE}/submission/?" + urllib.parse.urlencode(params)
    print(f"  GET {url}", file=sys.stderr)
    try:
        data = get(url)
    except Exception as e:
        print(f"    !! {e}", file=sys.stderr)
        return []
    return data.get("data", [])

def fetch_comments(post_id, size=COMMENTS_PER_POST):
    params = {
        "link_id": post_id if post_id.startswith("t3_") else f"t3_{post_id}",
        "size": size,
        "sort": "desc",
        "sort_type": "score",
    }
    url = f"{BASE}/comment/?" + urllib.parse.urlencode(params)
    try:
        data = get(url)
    except Exception as e:
        print(f"    !! comments {e}", file=sys.stderr)
        return []
    return data.get("data", [])

def main():
    summary = {"subs": {}, "total_posts": 0, "total_comments": 0}
    all_quotes = []

    for sub, q, min_score, n in TARGETS:
        print(f"\n=== r/{sub} {'(search: ' + q + ')' if q else ''} ===", file=sys.stderr)
        raw_posts = fetch_submissions(sub, q, min_score, n)
        print(f"  -> {len(raw_posts)} posts", file=sys.stderr)

        posts_clean = []
        for d in raw_posts:
            posts_clean.append({
                "id": d.get("id"),
                "title": d.get("title", ""),
                "selftext": d.get("selftext", ""),
                "score": d.get("score", 0),
                "num_comments": d.get("num_comments", 0),
                "permalink": f"https://www.reddit.com{d.get('permalink', '')}",
                "author": d.get("author"),
                "subreddit": d.get("subreddit"),
                "created_utc": d.get("created_utc"),
                "top_comments": [],
            })

        # Sort by score then by num_comments and pick top N for comment fetching
        posts_clean.sort(key=lambda p: (p["score"], p["num_comments"]), reverse=True)
        for i, p in enumerate(posts_clean[:POSTS_FOR_COMMENTS]):
            time.sleep(1.2)  # polite
            raw_comments = fetch_comments(p["id"])
            for c in raw_comments:
                body = c.get("body", "")
                if body in ("", "[deleted]", "[removed]") or len(body) < 60:
                    continue
                p["top_comments"].append({
                    "body": body,
                    "score": c.get("score", 0),
                    "author": c.get("author"),
                    "permalink": f"https://www.reddit.com{c.get('permalink', '')}",
                })
            print(f"    [{i+1}/{POSTS_FOR_COMMENTS}] score={p['score']} {p['title'][:60]} -> {len(p['top_comments'])} comments", file=sys.stderr)

        out_file = OUT / f"r-{sub}.json"
        out_file.write_text(json.dumps(posts_clean, indent=2, ensure_ascii=False))
        cmt_total = sum(len(p["top_comments"]) for p in posts_clean)
        summary["subs"][sub] = {"posts": len(posts_clean), "comments": cmt_total}
        summary["total_posts"] += len(posts_clean)
        summary["total_comments"] += cmt_total

        # Build flat quote list filtering for substance
        for p in posts_clean:
            if p["selftext"] and len(p["selftext"]) > 150:
                all_quotes.append({
                    "type": "post",
                    "sub": sub,
                    "title": p["title"],
                    "score": p["score"],
                    "comments": p["num_comments"],
                    "permalink": p["permalink"],
                    "text": p["selftext"][:3000],
                })
            for c in p["top_comments"]:
                if len(c["body"]) > 100:
                    all_quotes.append({
                        "type": "comment",
                        "sub": sub,
                        "score": c["score"],
                        "permalink": c["permalink"],
                        "text": c["body"][:2000],
                    })

        time.sleep(1.5)

    (OUT / "all-quotes.json").write_text(json.dumps(all_quotes, indent=2, ensure_ascii=False))
    (OUT / "summary.json").write_text(json.dumps(summary, indent=2))
    print(f"\n=== DONE ===", file=sys.stderr)
    print(f"Total posts: {summary['total_posts']}, comments: {summary['total_comments']}, quotes: {len(all_quotes)}", file=sys.stderr)

if __name__ == "__main__":
    main()

"""Refresh Italy and Poland degree-study news from configured official sources."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from hashlib import sha256
from html import escape
import json
from pathlib import Path
import re
from urllib.parse import urljoin, urlsplit

from official_news import canonical, clean, fetch, parse_date, relevant_notice, safe_url

ROOT = Path(__file__).resolve().parents[1]
COUNTRIES = ("italy", "poland")
EXCLUDED = re.compile(
    r"交換留学|短期留学|語学留学|高校留学|出張|研修旅行|日本語教育|協賛|"
    r"\b(?:Erasmus|CEEPUS|exchange students?|summer schools?|PhD|doctoral|research grants?)\b",
    re.I,
)
BEGIN = "<!-- OFFICIAL_NEWS_START -->"
END = "<!-- OFFICIAL_NEWS_END -->"


def publication_date(text):
    text = clean(text)
    match = re.search(r"\b(\d{1,2})[./](\d{1,2})[./](20\d{2})\b", text)
    match = match or re.search(r"\b(\d{1,2})\s+(\d{1,2})月\s+(20\d{2})\b", text)
    if match:
        day, month, year = map(int, match.groups())
        try:
            return date(year, month, day)
        except ValueError:
            return None
    return parse_date(text)


def feed_items(source, soup, today, previous):
    cards = soup.select(source["selector"])
    if not any(card.select_one(source["link_selector"]) for card in cards):
        raise ValueError("Official news links were not found")
    items = []
    seen = set(previous.get("seen", []))
    for card in cards:
        link = card.select_one(source["link_selector"])
        if not link or not link.get("href"):
            continue
        title = clean(link.get_text(" ", strip=True))
        url = canonical(urljoin(source["url"], link["href"]))
        if not safe_url(url, source["hosts"]) or not re.search(source["path_pattern"], urlsplit(url).path):
            continue
        if not re.search(source["topics"], title, re.I) or EXCLUDED.search(title) or not relevant_notice(title, url):
            continue
        date_selector = source.get("date_selector")
        date_node = card.select_one(date_selector) if date_selector else None
        if date_selector:
            if date_node is None:
                continue
            stamp = publication_date(date_node.get("datetime") or date_node.get_text(" ", strip=True))
            if stamp is None or not today - timedelta(days=90) <= stamp <= today:
                continue
            category = source["name"]
        else:
            already_seen = url in seen
            seen.add(url)
            if "seen" not in previous or already_seen:
                continue
            stamp, category = today, source["name"] + "・掲載確認"
        items.append({"title": title, "url": url, "date": stamp.isoformat(), "category": category})
    return items, {"seen": sorted(seen)} if not source.get("date_selector") else {}


def watch_item(source, soup, today, previous):
    heading = source.get("heading", r".")
    if not any(re.search(heading, node.get_text(" ", strip=True), re.I) for node in soup.select("h1,h2,h3")):
        raise ValueError("Expected heading was not found")
    body = soup.select_one(source["selector"])
    if body is None:
        raise ValueError("Expected page content was not found")
    for tag in body.select("script, style, nav, footer, header, [aria-hidden=true]"):
        tag.decompose()
    text = clean(body.get_text(" ", strip=True))
    if len(text) < 50:
        raise ValueError("Page content was too short")
    links = [urljoin(source["url"], link["href"]) for link in body.select("a[href]") if not link["href"].startswith("#")]
    digest = sha256((text + "\n" + "\n".join(sorted(set(links)))).encode()).hexdigest()
    if previous.get("version") == 1 and previous.get("fingerprint") != digest:
        item = {"title": source["title"], "url": source["url"], "date": today.isoformat(),
                "category": source["name"] + "・変更確認"}
        return [item], {"version": 1, "fingerprint": digest}
    return [], {"version": 1, "fingerprint": digest}


def load(path, default):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def write(path, value):
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)


def render(page, updates, document, today):
    def newest(items, limit):
        return sorted((item for item in items if item["date"] <= today.isoformat()),
                      key=lambda item: item["date"], reverse=True)[:limit]

    rows = newest(newest(updates, 3) + newest(document["items"], 5), 8)
    cards = []
    for item in rows:
        stamp = escape(item["date"])
        category = escape(item.get("category", "公式情報"))
        summary = "<p>" + escape(item["summary"]) + "</p>" if item.get("summary") else ""
        cards.append(f'<article class="newsItem"><time datetime="{stamp}">{stamp} / {category}</time>'
                     f'<a href="{escape(item["url"])}">{escape(item["title"])}</a>{summary}</article>')
    checked = document.get("checkedOn")
    status = f"公式情報の最終確認日 {escape(checked)}" if checked else "公式情報を毎日確認します。"
    listing = "\n".join(cards) or "<p>公式情報の新着を確認しています。</p>"
    replacement = (f'{BEGIN}\n<div data-news-list>\n{listing}\n</div>\n'
                   f'<p class="mapSourceNote">{status}</p>\n{END}')
    result, count = re.subn(f"{BEGIN}.*?{END}", lambda _: replacement, page, flags=re.S)
    if count != 1:
        raise ValueError("Expected exactly one news region")
    return result


def refresh(country, today, render_only=False):
    site = ROOT / country
    data = site / "data"
    page = site / "index.html"
    document = load(data / "news.json", {"items": []})
    if not render_only:
        sources = load(data / "news-sources.json", [])
        state = load(data / "news-state.json", {})
        by_url = {canonical(item["url"]): item for item in document["items"]}
        checked_on = today.isoformat()

        def collect(source):
            url = source["url"]
            try:
                soup = fetch(url, source["hosts"])
                reader = feed_items if source["kind"] == "feed" else watch_item
                items, record = reader(source, soup, today, state.get(url, {}))
                return source, items, record, {"checkedOn": checked_on}
            except Exception as error:
                return source, [], {}, {"error": str(error)}

        with ThreadPoolExecutor(max_workers=6) as pool:
            results = list(pool.map(collect, sources))
        statuses = []
        for source, items, record, status in results:
            url = source["url"]
            statuses.append({"name": source["name"], "endpoint": url, **status})
            if "checkedOn" not in status:
                continue
            state[url] = record
            for item in items:
                key = canonical(item["url"])
                existing = by_url.get(key)
                if existing is None or (item["date"] >= existing["date"] and not existing.get("summary")):
                    by_url[key] = item
                elif "変更確認" in item["category"]:
                    # A watched page changed, so retain the newer alert instead of an outdated summary.
                    by_url[key] = item
        document["items"] = sorted(by_url.values(), key=lambda item: item["date"], reverse=True)[:60]
        document["lastAttempt"] = checked_on
        if any("checkedOn" in status for status in statuses):
            document["checkedOn"] = checked_on
        write(data / "news.json", document)
        write(data / "news-state.json", state)
        write(data / "news-status.json", {"attemptedOn": checked_on, "sources": statuses})
        print(f'{country}: {sum("checkedOn" in item for item in statuses)}/{len(statuses)} sources checked')

    updates = load(data / "site-updates.json", [])
    page.write_text(render(page.read_text(encoding="utf-8"), updates, document, today), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render-only", action="store_true")
    args = parser.parse_args()
    today = datetime.now(timezone.utc).date()
    for country in COUNTRIES:
        refresh(country, today, args.render_only)


if __name__ == "__main__":
    main()

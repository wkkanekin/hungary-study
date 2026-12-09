from datetime import date
from pathlib import Path
import sys
import unittest

from bs4 import BeautifulSoup

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from refresh_study_news import BEGIN, END, feed_items, publication_date, render, watch_item


TODAY = date(2026, 12, 9)
FEED = {
    "name": "Official news",
    "url": "https://university.example/news",
    "hosts": ["university.example"],
    "selector": "article",
    "link_selector": "h2 a",
    "path_pattern": r"^/news/",
    "topics": "admission|奨学金",
}
WATCH = {
    "name": "Official admissions",
    "url": "https://university.example/admission",
    "heading": "Master admission",
    "selector": "main",
    "title": "募集情報が更新されました",
}


def soup(markup):
    return BeautifulSoup(markup, "html.parser")


def card(link, title, stamp="09.12.2026"):
    return f'<article><h2><a href="{link}">{title}</a></h2><time>{stamp}</time></article>'


class StudyNewsTest(unittest.TestCase):
    def test_publication_dates(self):
        for text in ["09.12.2026", "9 12月 2026", "Opublikowano: 09/12/2026", "2026-12-09"]:
            self.assertEqual(publication_date(text), TODAY)
        self.assertIsNone(publication_date("31/11/2026"))

    def test_dated_feed_requires_relevant_official_article(self):
        page = soup(
            card("/news/application", "Master admission")
            + card("https://outside.example/news/test", "Master admission")
            + card("/events/application", "Master admission")
            + card("/news/other", "Research news")
            + card("/news/exchange", "Admission for exchange students")
            + card("/news/future", "Master admission", "10.12.2026")
        )
        items, _ = feed_items({**FEED, "date_selector": "time"}, page, TODAY, {})
        self.assertEqual([item["url"] for item in items], ["https://university.example/news/application"])

    def test_undated_feed_reports_new_entries_after_first_success(self):
        first = card("/news/old", "Master admission")
        items, state = feed_items(FEED, soup(first), TODAY, {})
        self.assertEqual(items, [])
        self.assertEqual(state["seen"], ["https://university.example/news/old"])
        items, state = feed_items(FEED, soup(first + card("/news/new", "Bachelor admission")), TODAY, state)
        self.assertEqual([item["category"] for item in items], ["Official news・掲載確認"])
        self.assertEqual(len(state["seen"]), 2)

    def test_watch_ignores_navigation_and_detects_deadline_change(self):
        def page(deadline, nav):
            return soup(f"<main><h1>Master admission</h1><nav>{nav}</nav>"
                        f"<p>Application deadline for international students: {deadline}</p></main>")
        first, state = watch_item(WATCH, page("15 January", "Menu"), TODAY, {})
        self.assertEqual(first, [])
        same, state = watch_item(WATCH, page("15 January", "Updated menu"), TODAY, state)
        self.assertEqual(same, [])
        changed, _ = watch_item(WATCH, page("16 January", "Menu"), TODAY, state)
        self.assertEqual(changed[0]["category"], "Official admissions・変更確認")

    def test_render_only_changes_news_region_and_escapes_text(self):
        page = "Keep prefix " + BEGIN + " stale " + END + " Keep suffix"
        document = {"items": [{"title": "<b>Official & current</b>", "url": "https://university.example/news",
                               "date": "2026-12-09"}], "checkedOn": "2026-12-09"}
        result = render(page, [], document, TODAY)
        self.assertTrue(result.startswith("Keep prefix " + BEGIN))
        self.assertTrue(result.endswith(END + " Keep suffix"))
        self.assertIn("&lt;b&gt;Official &amp; current&lt;/b&gt;", result)
        self.assertEqual(render(result, [], document, TODAY), result)


if __name__ == "__main__":
    unittest.main()

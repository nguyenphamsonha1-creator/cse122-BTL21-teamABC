from html.parser import HTMLParser
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
CORE_PAGES = [
    "visitor-problem-overview.html",
    "visitor-problem-statements.html",
    "visitor-topic-feedback.html",
    "student-dashboard.html",
    "student-problem-list.html",
    "student-code-editor.html",
    "student-test-result.html",
    "student-code-explain.html",
    "teacher-dashboard.html",
    "teacher-problem-manage.html",
    "teacher-test-case-build.html",
    "teacher-grading.html",
    "teacher-analysis.html",
    "admin-dashboard.html",
    "admin-user-management.html",
    "admin-problem-config.html",
]
SHARED_PAGES = [
    "index.html",
    "login.html",
    "register.html",
    "forgot-password.html",
    "profile.html",
    "settings.html",
    "notifications.html",
    "403.html",
    "404.html",
]


class ResourceParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stylesheets = []
        self.scripts = []
        self.inline_style = False
        self.inline_script = False
        self.screen = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "link" and attrs.get("rel") == "stylesheet":
            self.stylesheets.append(attrs.get("href"))
        if tag == "script":
            self.scripts.append(attrs.get("src"))
            if not attrs.get("src"):
                self.inline_script = True
        if tag == "style":
            self.inline_style = True
        if tag == "body":
            self.screen = attrs.get("data-screen")


class PageSplitTests(unittest.TestCase):
    def test_all_documented_pages_exist(self):
        for filename in CORE_PAGES + SHARED_PAGES:
            with self.subTest(filename=filename):
                self.assertTrue((ROOT / filename).is_file(), f"missing {filename}")

    def test_each_page_uses_shared_external_assets(self):
        for filename in CORE_PAGES + SHARED_PAGES:
            with self.subTest(filename=filename):
                parser = ResourceParser()
                parser.feed((ROOT / filename).read_text(encoding="utf-8"))
                self.assertIn("static/css/style.css", parser.stylesheets)
                self.assertIn("static/js/main.js", parser.scripts)
                self.assertFalse(parser.inline_style)
                self.assertFalse(parser.inline_script)

    def test_screen_marker_matches_each_filename(self):
        for filename in CORE_PAGES + SHARED_PAGES:
            with self.subTest(filename=filename):
                parser = ResourceParser()
                parser.feed((ROOT / filename).read_text(encoding="utf-8"))
                self.assertEqual(parser.screen, Path(filename).stem)

    def test_shared_assets_exist(self):
        self.assertTrue((ROOT / "static/css/style.css").is_file())
        self.assertTrue((ROOT / "static/js/main.js").is_file())
        self.assertGreater((ROOT / "static/css/style.css").stat().st_size, 0)
        self.assertGreater((ROOT / "static/js/main.js").stat().st_size, 0)


if __name__ == "__main__":
    unittest.main()

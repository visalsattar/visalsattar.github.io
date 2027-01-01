"""Checks the pages without a browser: python3 tests/check.py
Every local link and file exists, every ?v= matches its file, every picture has alt text,
every screenshot has its true size and a WebP copy, and every public page is in sitemap.xml."""
import hashlib, struct, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
errors = []

class Page(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file, self.webp = file, None
        self.feed(file.read_text(encoding="utf-8"))

    def bad(self, what):
        errors.append(f"{self.file.relative_to(ROOT)}:{self.getpos()[0]}: {what}")

    def local(self, url):
        u = urlsplit(url)
        if u.scheme or u.netloc or not u.path:
            return None
        path = ROOT / unquote(u.path).lstrip("/") if u.path.startswith("/") else self.file.parent / unquote(u.path)
        path = path / "index.html" if path.is_dir() else path
        if not path.is_file():
            return self.bad(f"{url} does not exist")
        if u.query.startswith("v=") and u.query[2:] != hashlib.sha256(path.read_bytes()).hexdigest()[:8]:
            self.bad(f"{url} has an old ?v=, so visitors may keep the old file")
        return path

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for name in ("href", "src", "srcset"):
            if a.get(name):
                path = self.local(a[name])
                if name == "srcset":
                    self.webp = path
        if tag == "img":
            if not a.get("alt"):
                self.bad("picture without alt text")
            png = self.local(a["src"])
            if png and png.suffix == ".png" and a.get("loading") == "lazy":
                size = struct.unpack(">II", png.read_bytes()[16:24])
                if (a.get("width"), a.get("height")) != tuple(map(str, size)):
                    self.bad(f"{a['src']} is {size[0]}x{size[1]}; wrong width or height makes the page jump")
            if a.get("loading") == "lazy" and not self.webp:
                self.bad(f"{a['src']} has no WebP copy")

    def handle_endtag(self, tag):
        if tag == "picture":
            self.webp = None

pages = [p for p in ROOT.rglob("*.html") if "_template" not in p.parts]
sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
for p in pages:
    Page(p)
    url = "https://visalsattar.github.io/" + p.relative_to(ROOT).as_posix().removesuffix("index.html")
    if 'name="robots" content="noindex' not in p.read_text(encoding="utf-8") and f"<loc>{url}</loc>" not in sitemap:
        errors.append(f"{p.relative_to(ROOT)}: not in sitemap.xml")
print("\n".join(errors) or f"{len(pages)} pages are fine")
sys.exit(bool(errors))

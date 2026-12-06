"""Build submission/01_Report.pdf and submission/03_AI_Evidence.pdf from the Markdown/CSV sources.

The Markdown and CSV files in docs/ and ai/ are the single source of truth; this script only
renders them, so the PDFs always say the same thing as the repository.

usage:  python tools/build_submission.py
needs:  Python 3.10+, the `markdown` package, Microsoft Edge or Google Chrome (headless print)
"""
from __future__ import annotations

import csv
import html
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
OUT = ROOT / "submission"

BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "msedge", "google-chrome", "chromium",
]

CSS = """
@page { size: A4; margin: 16mm 15mm; }
body { font-family: "Segoe UI", Arial, sans-serif; font-size: 10pt; line-height: 1.45; color: #1b1f24; }
h1 { font-size: 20pt; border-bottom: 2px solid #0f766e; padding-bottom: 4px; margin-top: 0; }
h2 { font-size: 14pt; color: #0f766e; margin-top: 18px; }
h3 { font-size: 11.5pt; }
table { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 8.6pt; }
th, td { border: 1px solid #c9d1d9; padding: 3px 5px; vertical-align: top; text-align: left; }
th { background: #eef6f5; }
code { font-family: Consolas, monospace; font-size: 8.8pt; background: #f3f5f7; padding: 0 2px; }
pre { background: #f3f5f7; padding: 7px; white-space: pre-wrap; word-break: break-word; font-size: 8.3pt; }
pre code { background: none; }
.chapter { page-break-before: always; }
.cover { text-align: center; padding-top: 70mm; }
.cover h1 { border: 0; font-size: 26pt; }
.meta { color: #555; }
img { max-width: 100%; border: 1px solid #c9d1d9; }
"""


def md(text: str) -> str:
    return markdown.markdown(text, extensions=["tables", "fenced_code", "sane_lists"])


def csv_table(path: Path) -> str:
    with path.open(encoding="utf-8", newline="") as f:
        rows = list(csv.reader(f))
    head, body = rows[0], rows[1:]
    out = ["<table><thead><tr>"] + [f"<th>{html.escape(h)}</th>" for h in head] + ["</tr></thead><tbody>"]
    for r in body:
        out.append("<tr>" + "".join(f"<td>{html.escape(c)}</td>" for c in r) + "</tr>")
    out.append("</tbody></table>")
    return "".join(out)


def find_browser() -> str:
    for b in BROWSERS:
        if Path(b).exists() or shutil.which(b):
            return b
    raise SystemExit("No Edge/Chrome found for PDF printing")


def to_pdf(html_doc: str, pdf: Path) -> None:
    browser = find_browser()
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "doc.html"
        src.write_text(html_doc, encoding="utf-8")
        subprocess.run(
            [browser, "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
             f"--print-to-pdf={pdf}", src.as_uri()],
            check=True, capture_output=True, timeout=180,
        )
    print("wrote", pdf.relative_to(ROOT), pdf.stat().st_size, "bytes")


def page(title: str, body: str) -> str:
    return (f"<!doctype html><html lang='en'><head><meta charset='utf-8'><title>{html.escape(title)}</title>"
            f"<base href='{DOCS.as_uri()}/'><style>{CSS}</style></head><body>{body}</body></html>")


def build_report(sub: dict) -> None:
    parts = [
        "<div class='cover'><h1>TSIS #01 – Vibe-Coded Personal Website</h1>"
        "<p class='meta'>Software Engineering (CSCI2208), Kazakh-British Technical University, Fall 2026</p>"
        f"<p><b>{html.escape(sub['full_name'])}</b> · {html.escape(sub['student_id'])} · group {html.escape(sub['group'])}</p>"
        f"<p>Website: {html.escape(sub['site_url'])}<br>Repository: {html.escape(sub['repo_url'])}"
        f"<br>Release: {html.escape(sub['release_tag'])} · Vibe-coding tool: {html.escape(sub['vibe_platform'])}</p></div>"
    ]
    chapters = [
        ("01_requirements.md", "requirements.csv"),
        ("02_content_privacy.md", None),
        ("03_design.md", None),
        ("diagrams/wireframes.md", None),
        ("04_testing.md", "tests.csv"),
        ("05_ai_review.md", None),
        ("06_deployment.md", None),
        ("07_reflection.md", None),
        ("08_checkpoints.md", None),
    ]
    for name, table in chapters:
        parts.append("<div class='chapter'>" + md((DOCS / name).read_text(encoding="utf-8")))
        if table:
            parts.append(f"<h3>{table}</h3>" + csv_table(DOCS / table))
        parts.append("</div>")
    # diagram sources appended as an appendix so the report contains the models themselves
    diag = ["<div class='chapter'><h1>Appendix – diagrams (rendered and source)</h1>"]
    for p in sorted((DOCS / "diagrams").glob("*")):
        if p.suffix in {".mmd", ".puml"}:
            svg = p.with_suffix(".svg")
            img = f"<img src='{svg.as_uri()}' style='max-height:200mm;border:0'>" if svg.exists() else ""
            diag.append(f"<div class='chapter'><h3>{p.name}</h3>{img}"
                        f"<pre><code>{html.escape(p.read_text(encoding='utf-8'))}</code></pre></div>")
    diag.append("</div>")
    parts += diag
    # screenshots used as test and launch evidence
    shots = ["<div class='chapter'><h1>Appendix – screenshots</h1>"]
    for p in sorted((DOCS / "evidence").iterdir()):
        if p.suffix.lower() in {".png", ".jpg", ".jpeg"}:
            shots.append(f"<h3>{p.name}</h3><img src='{p.as_uri()}' style='max-height:230mm'>")
    shots.append("</div>")
    parts += shots
    to_pdf(page("TSIS #01 Report", "".join(parts)), OUT / "01_Report.pdf")


def build_ai_evidence() -> None:
    parts = ["<div class='cover'><h1>TSIS #01 – AI evidence</h1>"
             "<p class='meta'>Exact prompts and complete responses of the AI exchanges, with my evaluation</p></div>"]
    for p in sorted((ROOT / "ai").glob("exchange-*.md")):
        text = p.read_text(encoding="utf-8")
        meta = ""
        if text.startswith("---"):
            _, front, text = text.split("---", 2)
            meta = "<pre><code>" + html.escape(front.strip()) + "</code></pre>"
        parts.append(f"<div class='chapter'><h1>{p.stem}</h1>{meta}{md(text)}</div>")
    parts.append("<div class='chapter'>" + md((DOCS / "05_ai_review.md").read_text(encoding="utf-8")) + "</div>")
    to_pdf(page("TSIS #01 AI evidence", "".join(parts)), OUT / "03_AI_Evidence.pdf")


if __name__ == "__main__":
    sub = json.loads((ROOT / "submission.json").read_text(encoding="utf-8"))
    OUT.mkdir(exist_ok=True)
    build_report(sub)
    build_ai_evidence()

"""Build submission/05_presentation.pptx (python-pptx).

usage: python tools/build_presentation.py
Facts and numbers are read from submission.json, docs/requirements.csv and docs/tests.csv,
so the slides match the report.
"""
from __future__ import annotations

import csv
import json
import subprocess
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Emu, Pt

ROOT = Path(__file__).resolve().parent.parent
INK = RGBColor(0x0E, 0x14, 0x1B)
PAPER = RGBColor(0xF7, 0xF8, 0xFA)
ACCENT = RGBColor(0x0F, 0x76, 0x6E)
MUTED = RGBColor(0x5B, 0x66, 0x73)
LINE = RGBColor(0xD5, 0xDB, 0xE1)

W, H = Emu(12192000), Emu(6858000)  # 16:9


def rows(name: str) -> list[dict]:
    with (ROOT / "docs" / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def git(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout.strip()


def add_text(slide, x, y, w, h, text, size=18, bold=False, color=INK, font="Segoe UI", align=PP_ALIGN.LEFT):
    box = slide.shapes.add_textbox(x, y, w, h)
    tf = box.text_frame
    tf.word_wrap = True
    lines = text if isinstance(text, list) else [text]
    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align
        r = p.add_run()
        r.text = line
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.color.rgb = color
        r.font.name = font
        p.space_after = Pt(6)
    return box


def base(prs, label: str, title: str):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    bg = s.background.fill
    bg.solid()
    bg.fore_color.rgb = PAPER
    add_text(s, Emu(700000), Emu(420000), Emu(9000000), Emu(400000), label.upper(), 12, True, ACCENT, "Consolas")
    add_text(s, Emu(700000), Emu(760000), Emu(10800000), Emu(800000), title, 30, True)
    bar = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Emu(700000), Emu(1560000), Emu(900000), Emu(45000))
    bar.fill.solid()
    bar.fill.fore_color.rgb = ACCENT
    bar.line.fill.background()
    return s


def card(slide, x, y, w, h, head, body):
    shp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, w, h)
    shp.adjustments[0] = 0.08
    shp.fill.solid()
    shp.fill.fore_color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    shp.line.color.rgb = LINE
    add_text(slide, x + Emu(180000), y + Emu(150000), w - Emu(360000), Emu(450000), head, 16, True, ACCENT)
    add_text(slide, x + Emu(180000), y + Emu(620000), w - Emu(360000), h - Emu(700000), body, 13, False, INK)


def bullets(slide, items, top=Emu(1900000), size=17):
    add_text(slide, Emu(700000), top, Emu(10800000), Emu(4500000), ["• " + i for i in items], size)


def main() -> None:
    sub = json.loads((ROOT / "submission.json").read_text(encoding="utf-8"))
    req = rows("requirements.csv")
    tests = rows("tests.csv")
    count = {t: sum(1 for r in req if r["type"] == t) for t in ("FR", "NFR", "US", "AC")}
    passed = sum(1 for t in tests if t["result"] == "PASS")
    commits = git("rev-list", "--count", "HEAD")
    run = subprocess.run(["node", "tools/check-site.mjs"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8").stdout
    checks = sum(1 for l in run.splitlines() if l.startswith(("PASS", "FAIL")))
    exchanges = len(list((ROOT / "ai").glob("exchange-*.md")))

    prs = Presentation()
    prs.slide_width, prs.slide_height = W, H

    # 1 title
    s = prs.slides.add_slide(prs.slide_layouts[6])
    s.background.fill.solid()
    s.background.fill.fore_color.rgb = INK
    add_text(s, Emu(800000), Emu(1700000), Emu(10500000), Emu(500000), "TSIS #01 · SOFTWARE ENGINEERING · KBTU", 14, True, RGBColor(0x5E, 0xEA, 0xD4), "Consolas")
    add_text(s, Emu(800000), Emu(2250000), Emu(10500000), Emu(1200000), "Vibe-coded personal website", 44, True, RGBColor(0xFF, 0xFF, 0xFF))
    add_text(s, Emu(800000), Emu(3500000), Emu(10500000), Emu(1600000),
             [f"{sub['full_name']} · {sub['student_id']} · {sub['group']}",
              sub["site_url"], sub["repo_url"]], 16, False, RGBColor(0xC9, 0xD1, 0xD9))

    # 2 development history
    s = base(prs, "Development history", "From requirements to launch in one traceable process")
    steps = [
        ("1 · Requirements", f"{count['FR']} FR, {count['NFR']} NFR, {count['US']} user stories, {count['AC']} acceptance criteria; 2 iterations"),
        ("2 · Design", "Sitemap, desktop + mobile wireframes, use-case, sequence and component diagrams"),
        ("3 · Vibe coding", "Exact initial prompt → first AI version kept in docs/evidence/first-output"),
        ("4 · Test → debug → refactor", "Automated checker + browser tests, 5 defects fixed, dead code removed"),
        ("5 · Review → launch", "Agentic review, HTTPS deployment, tag v1.0"),
    ]
    for i, (h, b) in enumerate(steps):
        card(s, Emu(700000 + i * 2180000), Emu(2000000), Emu(2050000), Emu(3300000), h, b)

    # 3 key features
    s = base(prs, "Key features", "What a visitor gets")
    feats = [
        ("Three languages", "Kazakh, Russian, English on every page; <html lang>, title and alt texts switch too; choice remembered"),
        ("Required content", "Intro, KBTU + BIL Kokshetau, Fall 2026 courses, activities, projects, plans, contact, privacy"),
        ("Mobile first", "No horizontal scroll at 375 px; menu button; language buttons always visible"),
        ("Accessible", "Landmarks, skip link, one h1, alt on every image, focus styles, reduced motion, 4.5:1 contrast"),
        ("Private by design", "No phone, address, grades or photos; no cookies or trackers of our own; mailto form"),
        ("Fast and safe", "≈90 KB, no frameworks or CDNs, CSP 'self', HTTPS redirect, security headers"),
    ]
    for i, (h, b) in enumerate(feats):
        card(s, Emu(700000 + (i % 3) * 3650000), Emu(1900000 + (i // 3) * 2300000), Emu(3500000), Emu(2150000), h, b)

    # 4 architecture
    s = base(prs, "Architecture", "Static site, one page, client-side translation")
    bullets(s, [
        "index.html with 8 data-section blocks + translated 404.html",
        "js/i18n.js – kk / ru / en dictionaries with identical keys, setLanguage() updates text, attributes, title, <html lang>",
        "js/main.js – mobile menu, fade-up on scroll, contact form validation (mailto, nothing sent to a server)",
        "css/style.css – custom properties, light/dark theme, mobile-first breakpoints",
        "Decision D-01: one page instead of eight → simpler navigation, longer page",
        "Decision D-02: JS dictionary instead of three HTML copies → no drift between languages, English-only without JS",
    ])

    # 5 quality
    s = base(prs, "Testing and quality", "Every acceptance criterion traced to a test")
    bullets(s, [
        f"{len(tests)} tests in docs/tests.csv, {passed} PASS; every AC-xx covered at least once",
        f"tools/check-site.mjs – {checks} automated checks (markers, i18n keys, alt, http://, privacy patterns, size); runs in CI",
        "Browser tests at 1366 px and 375 px: language switching, menu, form validation, no horizontal scroll",
        "Defects found and fixed: empty logo alt, \"GPA\" in privacy text, scroll-reveal hiding content, ?lang overwriting saved choice, cookie wording",
        "Security: HTTPS redirect, CSP 'self', nosniff, frame-ancestors none, no secrets in the repository",
    ])

    # 6 AI workflow
    s = base(prs, "AI workflow", "Claude Code as pair programmer – and as reviewer")
    bullets(s, [
        f"{exchanges} recorded exchanges: planning, implementation, testing, debugging, refactoring, review (ai/exchange-01…{exchanges:02d})",
        "Context engineering: requirement IDs, repository map, allowed-facts file, constraints in every prompt",
        "Two review rounds: agentic code review (13 findings) and a fresh QA pass of the live mirror; accepted / corrected / rejected with evidence (docs/05_ai_review.md)",
        "Rule: the AI may use only facts from docs/evidence/context-facts.md – no invented achievements",
    ])

    # 7 challenges
    s = base(prs, "Challenges", "What was hard")
    bullets(s, [
        "Downloading course materials: browser downloads blocked → used the Teams desktop app",
        "Animations vs. automated checks: content hidden until scrolled → redesigned reveal so content is never hidden",
        "Kazakh quality: AI drafts reviewed so Kazakh is real Kazakh, not Russian with Kazakh letters",
        "Free hosting: an InfinityFree account needs the owner's own sign-in, so a GitHub Pages HTTPS mirror (published by CI after the checks pass) was used for early deployed-site tests",
        "Honesty rules: only real tests, real AI exchanges and real checkpoints in the report",
    ])

    # 8 summary
    s = base(prs, "Summary of the report", "Definition of done")
    bullets(s, [
        f"Public HTTPS site: {sub['site_url']}",
        f"Repository: {sub['repo_url']} · release tag {sub['release_tag']} · history of small, meaningful commits",
        "01_Report.pdf – requirements, privacy, design, diagrams, tests, review, deployment, reflection, checkpoints",
        "03_AI_Evidence.pdf – exact prompts and complete responses with my evaluation",
        "Next improvement: per-language URLs for search engines and a real user test on more phones",
    ])

    out = ROOT / "submission" / "05_presentation.pptx"
    prs.save(out)
    print("wrote", out.relative_to(ROOT), out.stat().st_size, "bytes")


if __name__ == "__main__":
    main()

"""
Generate crisp, full narrated coding lecture MP4 videos for Mavrista courses.

Uses:
  - Pillow (PIL) for clean 1280x720 dark-navy/teal presentation slides
  - edge-tts (free Microsoft neural TTS) for natural instructor narration
  - imageio-ffmpeg (bundled ffmpeg binary) for H.264/AAC MP4 encoding

Usage:
  python scripts/generate_course_videos.py --course fullstack-mern
  python scripts/generate_course_videos.py --course fullstack-mern --task 1
"""

import argparse
import asyncio
import hashlib
import json
import os
import re
import subprocess
import tempfile
import textwrap
from pathlib import Path

import edge_tts
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

WIDTH = 1280
HEIGHT = 720
VOICE = "en-US-AndrewNeural"
RATE = "-4%"

BG_DARK = (11, 18, 32)
CARD_BG = (17, 28, 49)
CARD_BORDER = (38, 56, 86)
CODE_BG = (8, 13, 24)
TEAL = (20, 184, 166)
SKY = (56, 189, 248)
AMBER = (251, 191, 36)
EMERALD = (52, 211, 153)
ROSE = (251, 113, 133)
TEXT_LIGHT = (241, 245, 249)
TEXT_MUTED = (148, 163, 184)
TEXT_CODE = (226, 232, 240)

ROOT = Path(__file__).resolve().parent.parent
OUT_ROOT = ROOT / "public" / "videos" / "courses"


def load_font(size: int, bold: bool = False, mono: bool = False):
    candidates = []
    if mono:
        candidates = [
            "C:/Windows/Fonts/consolab.ttf" if bold else "C:/Windows/Fonts/consola.ttf",
            "C:/Windows/Fonts/CascadiaMono.ttf",
            "C:/Windows/Fonts/courbd.ttf" if bold else "C:/Windows/Fonts/cour.ttf",
        ]
    else:
        candidates = [
            "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw_header(draw: ImageDraw.ImageDraw, domain: str, course_title: str, task_num: int, slide_idx: int, total_slides: int):
    # Subtle top accent bar
    draw.rectangle([0, 0, WIDTH, 6], fill=TEAL)
    draw.rectangle([0, 0, WIDTH // 3, 6], fill=SKY)

    # Brand pill
    f_small = load_font(16, bold=True)
    f_muted = load_font(15, bold=False)
    draw.text((48, 28), "MAVRISTA TECHNOLOGIES", font=f_small, fill=TEAL)
    draw.text((285, 29), f"•   {domain}   •   {course_title}", font=f_muted, fill=TEXT_MUTED)

    # Task & slide badge on right
    badge_text = f"TASK {task_num}/5  |  SLIDE {slide_idx}/{total_slides}"
    bbox = draw.textbbox((0, 0), badge_text, font=load_font(14, bold=True))
    bw = bbox[2] - bbox[0] + 28
    draw.rounded_rectangle([WIDTH - 48 - bw, 22, WIDTH - 48, 54], radius=16, fill=CARD_BG, outline=CARD_BORDER, width=1)
    draw.text((WIDTH - 48 - bw + 14, 29), badge_text, font=load_font(14, bold=True), fill=SKY)

    # Divider
    draw.line([(48, 68), (WIDTH - 48, 68)], fill=CARD_BORDER, width=1)


def draw_footer(draw: ImageDraw.ImageDraw, progress_frac: float, hint: str = "Run the code in your Mavrista workspace and submit for Trainer review"):
    draw.line([(48, HEIGHT - 50), (WIDTH - 48, HEIGHT - 50)], fill=CARD_BORDER, width=1)
    draw.text((48, HEIGHT - 36), hint, font=load_font(14), fill=TEXT_MUTED)

    # Progress bar on bottom right
    bar_w = 240
    bar_x = WIDTH - 48 - bar_w
    bar_y = HEIGHT - 31
    draw.rounded_rectangle([bar_x, bar_y, bar_x + bar_w, bar_y + 8], radius=4, fill=CARD_BG)
    fill_w = max(12, int(bar_w * progress_frac))
    draw.rounded_rectangle([bar_x, bar_y, bar_x + fill_w, bar_y + 8], radius=4, fill=TEAL)


def draw_wrapped(draw: ImageDraw.ImageDraw, text: str, x: int, y: int, font, fill, max_width: int, line_gap: int = 8) -> int:
    words = text.split()
    lines = []
    current = ""
    for w in words:
        test = (current + " " + w).strip()
        if draw.textbbox((0, 0), test, font=font)[2] <= max_width:
            current = test
        else:
            if current:
                lines.append(current)
            current = w
    if current:
        lines.append(current)
    for line in lines:
        draw.text((x, y), line, font=font, fill=fill)
        bbox = draw.textbbox((0, 0), line, font=font)
        y += (bbox[3] - bbox[1]) + line_gap
    return y


def draw_code_block(draw: ImageDraw.ImageDraw, code: str, x: int, y: int, w: int, h: int, title: str = "CODE"):
    draw.rounded_rectangle([x, y, x + w, y + h], radius=14, fill=CODE_BG, outline=CARD_BORDER, width=2)
    draw.rounded_rectangle([x, y, x + w, y + 36], radius=14, fill=(20, 31, 52))
    draw.rectangle([x, y + 22, x + w, y + 36], fill=(20, 31, 52))
    # Mac dots
    draw.ellipse([x + 16, y + 12, x + 26, y + 22], fill=ROSE)
    draw.ellipse([x + 34, y + 12, x + 44, y + 22], fill=AMBER)
    draw.ellipse([x + 52, y + 12, x + 62, y + 22], fill=EMERALD)
    draw.text((x + 76, y + 9), title, font=load_font(14, bold=True, mono=True), fill=TEXT_MUTED)

    f_code = load_font(19, mono=True)
    cy = y + 52
    for raw_line in code.strip("\n").splitlines():
        color = TEXT_CODE
        stripped = raw_line.strip()
        if stripped.startswith("//") or stripped.startswith("#"):
            color = EMERALD if "TODO" not in stripped else AMBER
        elif any(stripped.startswith(k) for k in ("function ", "const ", "let ", "return ", "def ", "class ", "import ", "console.log", "print(")):
            color = SKY
        draw.text((x + 22, cy), raw_line[:74], font=f_code, fill=color)
        cy += 29
        if cy > y + h - 24:
            break


def render_slide(slide: dict, domain: str, course_title: str, task_num: int, idx: int, total: int, out_path: Path):
    img = Image.new("RGB", (WIDTH, HEIGHT), BG_DARK)
    draw = ImageDraw.Draw(img)

    # Soft decorative glow circle in top right
    glow = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([WIDTH - 360, -140, WIDTH + 120, 340], fill=(20, 184, 166, 20))
    gd.ellipse([-140, HEIGHT - 280, 300, HEIGHT + 160], fill=(56, 189, 248, 16))
    img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
    draw = ImageDraw.Draw(img)

    draw_header(draw, domain, course_title, task_num, idx, total)
    draw_footer(draw, idx / total)

    kind = slide["kind"]
    if kind == "title":
        # Pill label
        pill = slide.get("eyebrow", f"STEP {task_num} OF 5")
        f_pill = load_font(16, bold=True)
        pw = draw.textbbox((0, 0), pill, font=f_pill)[2] + 32
        draw.rounded_rectangle([64, 128, 64 + pw, 166], radius=19, fill=(19, 48, 63), outline=TEAL, width=1)
        draw.text((80, 137), pill, font=f_pill, fill=TEAL)

        # Big title
        y = draw_wrapped(draw, slide["title"], 64, 198, load_font(50, bold=True), TEXT_LIGHT, WIDTH - 140, line_gap=12)
        y = draw_wrapped(draw, slide["subtitle"], 64, y + 18, load_font(24), TEXT_MUTED, WIDTH - 160, line_gap=10)

        # Bottom learning goals card
        goals = slide.get("bullets", [])
        if goals:
            cy = 445
            draw.rounded_rectangle([64, cy, WIDTH - 64, 628], radius=16, fill=CARD_BG, outline=CARD_BORDER, width=1)
            draw.text((92, cy + 20), "WHAT YOU WILL LEARN IN THIS LECTURE", font=load_font(15, bold=True), fill=SKY)
            gy = cy + 56
            for g in goals:
                draw.ellipse([94, gy + 8, 104, gy + 18], fill=TEAL)
                gy = draw_wrapped(draw, g, 118, gy, load_font(22), TEXT_LIGHT, WIDTH - 220, line_gap=6) + 8

    elif kind == "bullets":
        draw.text((64, 96), slide["title"], font=load_font(36, bold=True), fill=TEXT_LIGHT)
        if slide.get("subtitle"):
            draw.text((64, 146), slide["subtitle"], font=load_font(20), fill=SKY)
        y = 198
        for i, item in enumerate(slide["bullets"], 1):
            draw.rounded_rectangle([64, y, WIDTH - 64, y + 92], radius=14, fill=CARD_BG, outline=CARD_BORDER, width=1)
            draw.rounded_rectangle([84, y + 22, 130, y + 68], radius=10, fill=(19, 48, 63), outline=TEAL, width=1)
            draw.text((99, y + 30), str(i), font=load_font(22, bold=True), fill=TEAL)
            heading, body = item if isinstance(item, tuple) else (item, "")
            draw.text((152, y + 18), heading, font=load_font(22, bold=True), fill=TEXT_LIGHT)
            if body:
                draw_wrapped(draw, body, 152, y + 50, load_font(18), TEXT_MUTED, WIDTH - 250, line_gap=4)
            y += 108
            if y > HEIGHT - 150:
                break

    elif kind == "compare":
        draw.text((64, 96), slide["title"], font=load_font(36, bold=True), fill=TEXT_LIGHT)
        if slide.get("subtitle"):
            draw.text((64, 146), slide["subtitle"], font=load_font(20), fill=TEXT_MUTED)

        col_w = (WIDTH - 128 - 32) // 2
        left_title, left_lines = slide["left"]
        right_title, right_lines = slide["right"]

        # Left card
        draw.rounded_rectangle([64, 198, 64 + col_w, 610], radius=16, fill=CARD_BG, outline=ROSE, width=2)
        draw.text((92, 224), left_title, font=load_font(24, bold=True), fill=ROSE)
        ly = 278
        for line in left_lines:
            ly = draw_wrapped(draw, line, 92, ly, load_font(20, mono=slide.get("mono", False)), TEXT_LIGHT, col_w - 56, line_gap=6) + 12

        # Right card
        rx = 64 + col_w + 32
        draw.rounded_rectangle([rx, 198, rx + col_w, 610], radius=16, fill=CARD_BG, outline=EMERALD, width=2)
        draw.text((rx + 28, 224), right_title, font=load_font(24, bold=True), fill=EMERALD)
        ry = 278
        for line in right_lines:
            ry = draw_wrapped(draw, line, rx + 28, ry, load_font(20, mono=slide.get("mono", False)), TEXT_LIGHT, col_w - 56, line_gap=6) + 12

    elif kind == "code":
        draw.text((64, 94), slide["title"], font=load_font(34, bold=True), fill=TEXT_LIGHT)
        if slide.get("subtitle"):
            draw.text((64, 140), slide["subtitle"], font=load_font(19), fill=TEXT_MUTED)
        draw_code_block(draw, slide["code"], 64, 182, WIDTH - 128, 330, slide.get("code_title", "CODE"))

        # Explanation strip below
        draw.rounded_rectangle([64, 528, WIDTH - 64, 636], radius=14, fill=CARD_BG, outline=TEAL, width=1)
        draw.text((90, 544), slide.get("note_title", "KEY TAKEAWAY"), font=load_font(14, bold=True), fill=TEAL)
        draw_wrapped(draw, slide["note"], 90, 570, load_font(19), TEXT_LIGHT, WIDTH - 180, line_gap=6)

    elif kind == "output":
        draw.text((64, 94), slide["title"], font=load_font(34, bold=True), fill=TEXT_LIGHT)
        draw_code_block(draw, slide["code"], 64, 154, WIDTH - 128, 250, slide.get("code_title", "SOLUTION"))
        draw_code_block(draw, slide["output"], 64, 422, WIDTH - 128, 212, "OUTPUT CONSOLE (EXPECTED)")

    elif kind == "checklist":
        draw.text((64, 96), slide["title"], font=load_font(36, bold=True), fill=TEXT_LIGHT)
        draw.text((64, 146), "Verify every item below before submitting your task", font=load_font(20), fill=TEXT_MUTED)
        y = 198
        for item in slide["bullets"]:
            draw.rounded_rectangle([64, y, WIDTH - 64, y + 72], radius=12, fill=CARD_BG, outline=CARD_BORDER, width=1)
            draw.rounded_rectangle([88, y + 18, 124, y + 54], radius=18, fill=(16, 62, 54), outline=EMERALD, width=1)
            draw.text((98, y + 23), "✓", font=load_font(20, bold=True), fill=EMERALD)
            draw.text((146, y + 23), item, font=load_font(21), fill=TEXT_LIGHT)
            y += 84

        cta = slide.get("cta", "Ready! Click Run Code in Mavrista, check the output, and submit for Trainer Review.")
        draw.rounded_rectangle([64, HEIGHT - 134, WIDTH - 64, HEIGHT - 72], radius=12, fill=(19, 48, 63), outline=TEAL, width=2)
        draw.text((92, HEIGHT - 115), cta, font=load_font(20, bold=True), fill=TEAL)

    img.save(out_path, "PNG")


TTS_CACHE_DIR = ROOT / "scripts" / ".tts_cache"


async def generate_tts(text: str, out_mp3: Path, retries: int = 8):
    TTS_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_key = hashlib.sha256(f"{VOICE}|{RATE}|{text}".encode("utf-8")).hexdigest()[:24]
    cached = TTS_CACHE_DIR / f"{cache_key}.mp3"
    if cached.exists() and cached.stat().st_size > 1000:
        out_mp3.write_bytes(cached.read_bytes())
        return

    last_err = None
    for attempt in range(1, retries + 1):
        try:
            communicate = edge_tts.Communicate(text=text, voice=VOICE, rate=RATE)
            await communicate.save(str(cached))
            if cached.exists() and cached.stat().st_size > 1000:
                out_mp3.write_bytes(cached.read_bytes())
                return
        except Exception as exc:
            last_err = exc
            wait = min(5.0, 1.5 * attempt)
            print(f"    [TTS retry {attempt}/{retries}] retrying in {wait:.1f}s...")
            await asyncio.sleep(wait)
    raise RuntimeError(f"TTS failed after {retries} attempts: {last_err}")


def probe_duration(ffmpeg_exe: str, media_path: Path) -> float:
    proc = subprocess.run(
        [ffmpeg_exe, "-i", str(media_path)],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", proc.stderr)
    if not m:
        return 6.0
    hours, minutes, secs = int(m.group(1)), int(m.group(2)), float(m.group(3))
    return hours * 3600 + minutes * 60 + secs


def build_task_video(course_slug: str, domain: str, course_title: str, task_spec: dict, skip_existing: bool = True):
    task_num = task_spec["task_num"]
    out_dir = OUT_ROOT / course_slug
    out_dir.mkdir(parents=True, exist_ok=True)
    final_mp4 = out_dir / f"task-{task_num}.mp4"
    if skip_existing and final_mp4.exists() and final_mp4.stat().st_size > 50_000:
        print(f"SKIP: {final_mp4} already exists ({final_mp4.stat().st_size / (1024 * 1024):.2f} MB)")
        return
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

    slides = task_spec["slides"]
    total = len(slides)

    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        segment_files = []

        for idx, slide in enumerate(slides, 1):
            png_path = tmp_path / f"slide-{idx}.png"
            mp3_path = tmp_path / f"slide-{idx}.mp3"
            seg_path = tmp_path / f"seg-{idx}.mp4"

            render_slide(slide, domain, course_title, task_num, idx, total, png_path)
            asyncio.run(generate_tts(slide["narration"], mp3_path))
            dur = probe_duration(ffmpeg_exe, mp3_path) + 0.6  # gentle pause after narration

            cmd = [
                ffmpeg_exe, "-y",
                "-loop", "1", "-framerate", "2", "-i", str(png_path),
                "-i", str(mp3_path),
                "-c:v", "libx264", "-tune", "stillimage",
                "-preset", "medium", "-crf", "24",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "128k", "-ar", "44100",
                "-t", f"{dur:.2f}",
                "-shortest",
                str(seg_path),
            ]
            subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            segment_files.append(seg_path)
            print(f"  [Task {task_num}] Slide {idx}/{total} rendered ({dur:.1f}s)")

        concat_txt = tmp_path / "concat.txt"
        concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in segment_files), encoding="utf-8")

        cmd_concat = [
            ffmpeg_exe, "-y",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-c", "copy",
            "-movflags", "+faststart",
            str(final_mp4),
        ]
        subprocess.run(cmd_concat, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    size_mb = final_mp4.stat().st_size / (1024 * 1024)
    total_dur = probe_duration(ffmpeg_exe, final_mp4)
    print(f"DONE: {final_mp4} ({total_dur:.1f}s, {size_mb:.2f} MB)")


# ---------------------------------------------------------------------------
# Course Content Scripts (100% matched to CourseRoadmapCatalog.java)
# ---------------------------------------------------------------------------

def get_web_dev_tasks(course_title: str):
    return [
        {
            "task_num": 1,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "WEB DEVELOPMENT ROADMAP • STEP 1 OF 5",
                    "title": "Semantic HTML & Responsive UI Foundations",
                    "subtitle": f"Master clean page structure, accessibility, and card generation for {course_title}.",
                    "bullets": [
                        "Replace generic <div> wrappers with meaningful semantic HTML5 landmarks",
                        "Apply essential accessibility practices for images, labels, and buttons",
                        "Choose between CSS Flexbox and CSS Grid for responsive layouts",
                        "Complete and run renderCourseCard() in JavaScript",
                    ],
                    "narration": (
                        f"Welcome to Task 1 of {course_title}: Semantic HTML and Responsive UI Foundations. "
                        "In this lecture, we will cover why semantic HTML5 matters, essential accessibility habits, "
                        "how to choose between Flexbox and CSS Grid, and how to complete the starter JavaScript exercise "
                        "so your first task passes verification cleanly."
                    ),
                },
                {
                    "kind": "compare",
                    "title": "Semantic HTML vs Generic Div Soup",
                    "subtitle": "Semantic tags tell browsers, screen readers, and search engines what each section means.",
                    "mono": True,
                    "left": (
                        "Avoid: Generic <div>",
                        [
                            "<div class=\"top\">",
                            "  <div class=\"links\">...</div>",
                            "</div>",
                            "<div class=\"content\">",
                            "  <div class=\"box\">Course</div>",
                            "</div>",
                            "<div class=\"bottom\">...</div>",
                        ],
                    ),
                    "right": (
                        "Prefer: Semantic HTML5",
                        [
                            "<header>",
                            "  <nav>...</nav>",
                            "</header>",
                            "<main>",
                            "  <article>Course</article>",
                            "</main>",
                            "<footer>...</footer>",
                        ],
                    ),
                    "narration": (
                        "Compare these two layouts. On the left, everything is a generic div, which gives zero meaning "
                        "to screen readers or search engines. On the right, semantic tags like header, nav, main, article, "
                        "and footer clearly describe the structure of the page. Visually they can look identical, "
                        "but semantic HTML is dramatically better for accessibility, SEO, and maintainability."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "Accessibility & Responsive Layout Essentials",
                    "subtitle": "Key concepts needed for your Task 1 written answers",
                    "bullets": [
                        ("Accessible Images & Forms", "Always add descriptive alt text on images, pair every input with a <label>, and use real <button> elements for click actions."),
                        ("CSS Flexbox (1D Layout)", "Best for aligning items along a single row or column — for example, a navigation bar with a logo on the left and links on the right."),
                        ("CSS Grid (2D Layout)", "Best for rows AND columns together — for example, a responsive 3-column course card grid that stacks on mobile."),
                    ],
                    "narration": (
                        "For accessibility, always provide descriptive alt text for images, connect every form input "
                        "to a label element, and use real button tags instead of clickable divs. "
                        "When styling layouts, think in dimensions. Use CSS Flexbox for one-dimensional layouts like a navigation bar. "
                        "Use CSS Grid for two-dimensional layouts like a responsive grid of course cards."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: renderCourseCard()",
                    "subtitle": "Replace the // TODO: comment with a real badge or action button inside the HTML string",
                    "code_title": "task1_exercise.js",
                    "code": (
                        "// Web Task 1: Build a reusable HTML card string generator\n"
                        "function renderCourseCard(courseTitle, level) {\n"
                        "  // TODO: Enhance the returned HTML card string with a badge or button\n"
                        "  return `<article class=\"card\"><h3>${courseTitle}</h3><p>Level: ${level}</p></article>`;\n"
                        "}\n\n"
                        "console.log(renderCourseCard('" + course_title + "', 'Beginner'));\n"
                        "console.log(renderCourseCard('Responsive CSS Grid', 'Intermediate'));"
                    ),
                    "note_title": "WHAT TO WATCH OUT FOR",
                    "note": "Make sure you remove the // TODO: comment after enhancing the card! Automated verification checks that all TODO placeholders are cleared.",
                    "narration": (
                        "Now look at the starter exercise inside your workspace. "
                        "The renderCourseCard function uses a template literal to return an HTML article card. "
                        "Your job is to enhance it by adding a level badge span or a button element, "
                        "and then remove the TODO comment. Keeping the code clean ensures automated verification passes."
                    ),
                },
                {
                    "kind": "output",
                    "title": "Completed Solution & Expected Output",
                    "code_title": "solution.js",
                    "code": (
                        "function renderCourseCard(courseTitle, level) {\n"
                        "  return `<article class=\"card\">\n"
                        "    <span class=\"badge\">${level}</span>\n"
                        "    <h3>${courseTitle}</h3>\n"
                        "    <button type=\"button\">Explore Course</button>\n"
                        "  </article>`;\n"
                        "}"
                    ),
                    "output": (
                        "<article class=\"card\">\n"
                        "  <span class=\"badge\">Beginner</span>\n"
                        "  <h3>" + course_title + "</h3>\n"
                        "  <button type=\"button\">Explore Course</button>\n"
                        "</article>"
                    ),
                    "narration": (
                        "Here is a clean solution. We added a span badge for the level and a semantic button element "
                        "inside the article tag. When you click Run Code in the Mavrista workspace, "
                        "the Output Console will display clean, reusable HTML markup ready for any browser."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 1 Submission Checklist",
                    "bullets": [
                        "Answer at least 2 of the 3 web fundamentals questions clearly",
                        "Enhance renderCourseCard() with a badge or button element",
                        "Remove the // TODO: placeholder comment from the editor",
                        "Click Run Code and verify the HTML output prints without errors",
                    ],
                    "narration": (
                        "Before you submit Task 1, double-check all four items. "
                        "Answer at least two fundamentals questions, enhance renderCourseCard, remove the TODO comment, "
                        "and run the code to verify clean output. Once everything looks good, submit for trainer review!"
                    ),
                },
            ],
        },
        {
            "task_num": 2,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "WEB DEVELOPMENT ROADMAP • STEP 2 OF 5",
                    "title": "JavaScript DOM State & Interactive Logic",
                    "subtitle": "Manage dynamic UI data cleanly using immutable array methods and search optimization.",
                    "bullets": [
                        "Understand why modern UIs avoid mutating arrays directly",
                        "Use .filter() and .map() to derive clean state from a single source of truth",
                        "Learn how debouncing protects your API during live search typing",
                        "Complete and run getPendingModules(modules) in JavaScript",
                    ],
                    "narration": (
                        f"Welcome to Task 2 of {course_title}: JavaScript DOM State and Interactive Logic. "
                        "In this lesson, you will learn how modern frontend applications keep UI state predictable "
                        "using immutability, array filtering, and debouncing — and we will walk through the exact "
                        "getPendingModules starter exercise."
                    ),
                },
                {
                    "kind": "compare",
                    "title": "Mutating State vs Immutable State",
                    "subtitle": "Frameworks like React detect UI updates by comparing references, not scanning deep changes.",
                    "mono": True,
                    "left": (
                        "Avoid: Direct Mutation",
                        [
                            "modules.push(newItem);",
                            "modules.splice(0, 1);",
                            "",
                            "// Hard to debug bugs",
                            "// React may skip re-render",
                            "// Loses previous state",
                        ],
                    ),
                    "right": (
                        "Prefer: Immutable Updates",
                        [
                            "const next = [...modules, newItem];",
                            "const pending = modules",
                            "  .filter(m => !m.done);",
                            "const names = modules",
                            "  .map(m => m.name);",
                            "// Predictable & easy to test",
                        ],
                    ),
                    "narration": (
                        "On the left, methods like push and splice mutate the original array in place. "
                        "That makes bugs hard to trace and can stop frameworks like React from re-rendering. "
                        "On the right, spread syntax, filter, and map return brand-new arrays without touching the original. "
                        "That is the foundation of reliable UI state management."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "Smart Search Inputs: Why We Debounce",
                    "subtitle": "Key concept for Question 2 of your Task 2 exercise",
                    "bullets": [
                        ("The Problem", "Typing 'javascript' fires 10 keystroke events. Sending 10 API requests wastes bandwidth and can display stale results out of order."),
                        ("The Solution: Debounce", "Wait until the user pauses typing for 250 to 400 milliseconds using setTimeout and clearTimeout before calling the API."),
                        ("Bonus Benefit", "Your UI feels faster, your backend handles far less traffic, and search results stay accurate."),
                    ],
                    "narration": (
                        "When a user types a ten-letter word into a search box, firing an API request on every keystroke "
                        "wastes server resources and can cause flicker. Debouncing solves this by resetting a short timer "
                        "on every keypress, and only sending the API request once the user pauses for about three hundred milliseconds."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: getPendingModules()",
                    "subtitle": "Filter the module list to return only unfinished items without mutating the source array",
                    "code_title": "task2_exercise.js",
                    "code": (
                        "const modules = [\n"
                        "  { name: 'HTML5 Forms', done: true },\n"
                        "  { name: 'CSS Flexbox & Grid', done: true },\n"
                        "  { name: 'Async Fetch API', done: false },\n"
                        "  { name: 'JWT Auth Flows', done: false }\n"
                        "];\n\n"
                        "function getPendingModules(list) {\n"
                        "  // TODO: Return only modules where done is false\n"
                        "  return list.filter((m) => !m.done);\n"
                        "}\n\n"
                        "console.log('Pending modules:', getPendingModules(modules));"
                    ),
                    "note_title": "BONUS PRACTICE",
                    "note": "Try chaining .map((m) => m.name) to display only the titles, and remove the // TODO: comment before submitting.",
                    "narration": (
                        "In this starter exercise, we have four course modules, two completed and two pending. "
                        "Inside getPendingModules, list dot filter checks each module and keeps only items where done is false. "
                        "You can also experiment with chaining dot map to return just the module names. "
                        "Remember to remove the TODO comment before submitting."
                    ),
                },
                {
                    "kind": "output",
                    "title": "Completed Solution & Expected Output",
                    "code_title": "solution.js",
                    "code": (
                        "function getPendingModules(list) {\n"
                        "  return list.filter((m) => !m.done);\n"
                        "}\n"
                        "const pending = getPendingModules(modules);\n"
                        "console.log('Pending modules:', pending);"
                    ),
                    "output": (
                        "Pending modules: [\n"
                        "  { name: 'Async Fetch API', done: false },\n"
                        "  { name: 'JWT Auth Flows', done: false }\n"
                        "]"
                    ),
                    "narration": (
                        "When you run the code in Node, the Output Console displays the two unfinished modules: "
                        "Async Fetch API and JWT Auth Flows. The original modules array remains completely untouched."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 2 Submission Checklist",
                    "bullets": [
                        "Explain immutability (map/filter) in modern web UIs",
                        "Explain how debouncing avoids excessive search API calls",
                        "Complete getPendingModules() and remove the // TODO: comment",
                        "Click Run Code and verify the 2 pending modules print cleanly",
                    ],
                    "narration": (
                        "To pass Task 2, answer both state management questions, keep getPendingModules immutable, "
                        "remove the TODO comment, and run the code to verify the two pending modules appear. "
                        "Great work — submit when ready!"
                    ),
                },
            ],
        },
        {
            "task_num": 3,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "WEB DEVELOPMENT ROADMAP • STEP 3 OF 5",
                    "title": "REST API Integration & Form Validation",
                    "subtitle": "Master HTTP methods, status codes, CORS, and safe client-side payload validation.",
                    "bullets": [
                        "Know the core HTTP methods: GET, POST, PUT/PATCH, DELETE",
                        "Understand the critical difference between 401 and 403 status codes",
                        "Explain why validation is mandatory on BOTH frontend and backend",
                        "Complete validateSignup() with password length checking",
                    ],
                    "narration": (
                        f"Welcome to Task 3 of {course_title}: REST API Integration and Form Validation. "
                        "This is where frontend UI meets backend APIs. We will review HTTP methods, "
                        "key status codes like 401 versus 403, why CORS exists, and complete the validateSignup exercise."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "HTTP Methods & Critical Status Codes",
                    "subtitle": "Every web engineer should know these cold",
                    "bullets": [
                        ("CRUD Methods", "GET reads data, POST creates a record, PUT/PATCH updates a record, and DELETE removes a record."),
                        ("401 Unauthorized vs 403 Forbidden", "401 means you are NOT logged in (missing or invalid token). 403 means you ARE logged in, but lack permission for that action."),
                        ("CORS Protection", "Cross-Origin Resource Sharing lets a backend declare which browser origins are allowed to read its API responses safely."),
                    ],
                    "narration": (
                        "Remember the core HTTP methods: GET reads, POST creates, PUT or PATCH updates, and DELETE removes. "
                        "For status codes, never mix up 401 and 403. Four-oh-one means unauthenticated — please log in first. "
                        "Four-oh-three means you are logged in, but forbidden from accessing that resource. "
                        "And CORS lets a server explicitly control which browser domains are allowed to call it."
                    ),
                },
                {
                    "kind": "compare",
                    "title": "Frontend vs Backend Validation",
                    "subtitle": "Why you MUST validate user input on both sides",
                    "mono": False,
                    "left": (
                        "Frontend Only = Unsafe",
                        [
                            "• Gives instant UX feedback",
                            "• Easy to bypass using curl, Postman, or DevTools",
                            "• Never protects your database alone",
                            "• Users could submit weak passwords or invalid payloads directly",
                        ],
                    ),
                    "right": (
                        "Frontend + Backend = Safe",
                        [
                            "• Frontend helps honest users fix typos immediately",
                            "• Backend rejects tampered or invalid requests with 400",
                            "• Protects database integrity and business rules",
                            "• Handles loading, empty, and error states cleanly",
                        ],
                    ),
                    "narration": (
                        "Why can't we validate forms only in JavaScript? Because anyone can bypass your browser UI "
                        "using Postman or curl and send raw HTTP requests straight to your server. "
                        "Frontend validation gives users fast, friendly feedback, while backend validation is the real security boundary."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: validateSignup(data)",
                    "subtitle": "Add a rule requiring passwords to be at least 8 characters long",
                    "code_title": "task3_exercise.js",
                    "code": (
                        "function validateSignup(data) {\n"
                        "  const errors = [];\n"
                        "  if (!data.name || data.name.trim().length < 2) errors.push('Name is required');\n"
                        "  if (!data.email || !data.email.includes('@')) errors.push('Valid email required');\n"
                        "  // TODO: Add password length check (>= 8 characters)\n"
                        "  return { valid: errors.length === 0, errors };\n"
                        "}\n\n"
                        "console.log(validateSignup({ name: 'Aarav', email: 'aarav@example.com', password: 'secret' }));\n"
                        "console.log(validateSignup({ name: '', email: 'bad-email', password: '123' }));"
                    ),
                    "note_title": "WATCH THE TEST DATA",
                    "note": "'secret' is only 6 characters — so after your check, the first test call should return valid: false!",
                    "narration": (
                        "Look closely at the test data at the bottom. Aarav's password is 'secret', which is only six characters. "
                        "Once you add the eight-character check and push an error message when password length is under eight, "
                        "both sample calls will catch the invalid password and return valid: false."
                    ),
                },
                {
                    "kind": "output",
                    "title": "Completed Solution & Expected Output",
                    "code_title": "solution.js",
                    "code": (
                        "function validateSignup(data) {\n"
                        "  const errors = [];\n"
                        "  if (!data.name || data.name.trim().length < 2) errors.push('Name is required');\n"
                        "  if (!data.email || !data.email.includes('@')) errors.push('Valid email required');\n"
                        "  if (!data.password || data.password.length < 8) errors.push('Password must be 8+ chars');\n"
                        "  return { valid: errors.length === 0, errors };\n"
                        "}"
                    ),
                    "output": (
                        "{ valid: false, errors: [ 'Password must be 8+ chars' ] }\n"
                        "{ valid: false, errors: [ 'Name is required', 'Valid email required', 'Password must be 8+ chars' ] }"
                    ),
                    "narration": (
                        "With our guard clause in place, Aarav's signup flags the short password, "
                        "and the second call reports all three validation issues clearly. "
                        "This is the exact pattern you will use before calling fetch in real apps."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 3 Submission Checklist",
                    "bullets": [
                        "Explain HTTP 401 vs 403, dual validation, and CORS",
                        "Add the >= 8 character password check inside validateSignup()",
                        "Remove the // TODO: comment from your code",
                        "Click Run Code and verify both test cases return expected errors",
                    ],
                    "narration": (
                        "Verify all four items before submitting Task 3: answer the three REST questions, "
                        "add the password length check, remove the TODO comment, and run the code to confirm the output. "
                        "Once verified, submit for trainer review!"
                    ),
                },
            ],
        },
        {
            "task_num": 4,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "WEB DEVELOPMENT ROADMAP • STEP 4 OF 5",
                    "title": "Responsive Landing Page Mini-App",
                    "subtitle": "Build and preview a multi-file web mini-app directly inside the Mavrista Codespace.",
                    "bullets": [
                        "Structure src/index.html, src/app.js, and README.md cleanly",
                        "Add responsive CSS styling and interactive JavaScript behavior",
                        "Use the live Preview button inside the Codespace toolbar",
                        "Document features and run steps clearly for trainer review",
                    ],
                    "narration": (
                        f"Welcome to Task 4 of {course_title}: building your Responsive Landing Page Mini-App "
                        "right inside the Mavrista Codespace. You are now moving from single exercises "
                        "to a real multi-file project with HTML, CSS, JavaScript, and documentation."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "Clean Mini-App File Structure",
                    "subtitle": "Separation of concerns makes projects easy to read and extend",
                    "bullets": [
                        ("src/index.html", "Your semantic page layout, responsive card styling, and interactive DOM elements."),
                        ("src/app.js", "Clean JavaScript logic that handles interactions or runs test output via Node."),
                        ("README.md", "Explains what the app does, its features, and exact instructions to preview it."),
                    ],
                    "narration": (
                        "Inside your starter Codespace, you will see three core files. "
                        "src slash index dot html holds your layout and styling. "
                        "src slash app dot js contains your JavaScript logic. "
                        "And README dot md tells reviewers what you built and how to run it."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Building Interactive UI in Codespace",
                    "subtitle": "Keep your HTML semantic and attach clear event handlers",
                    "code_title": "src/index.html",
                    "code": (
                        "<main class=\"card\">\n"
                        "  <h1>" + course_title + "</h1>\n"
                        "  <p id=\"status\">Click the button to test interactivity.</p>\n"
                        "  <button id=\"ctaBtn\">Test Interaction</button>\n"
                        "</main>\n"
                        "<script>\n"
                        "  document.getElementById('ctaBtn').addEventListener('click', () => {\n"
                        "    document.getElementById('status').textContent = 'Web App Running Successfully!';\n"
                        "  });\n"
                        "</script>"
                    ),
                    "note_title": "TRY EXPANDING IT",
                    "note": "Add a dark/light toggle, a course filter list, or a working task counter to make your mini-app stand out.",
                    "narration": (
                        "Here is a clean pattern for interactivity. Select elements by ID, listen for click events, "
                        "and update the DOM cleanly. Try expanding your mini-app with a task counter, a filter box, "
                        "or a responsive grid of feature cards."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 4 Mini-App Checklist",
                    "bullets": [
                        "Keep HTML, JS, and README.md cleanly organized inside src/",
                        "Click Preview in Codespace to inspect src/index.html live",
                        "Click Run Project to verify src/app.js executes with zero errors",
                        "Update README.md with your app features and preview instructions",
                    ],
                    "narration": (
                        "Before submitting Task 4, test both the live Preview for index dot html and Run Project for app dot js. "
                        "Make sure your README accurately describes the features you built. Then submit your mini-app for trainer review!"
                    ),
                },
            ],
        },
        {
            "task_num": 5,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "WEB DEVELOPMENT ROADMAP • STEP 5 OF 5",
                    "title": "Full Web Application Capstone",
                    "subtitle": f"Bring everything together in a portfolio-ready multi-folder project for {course_title}.",
                    "bullets": [
                        "Organize folders cleanly: src/components/, src/index.html, README.md",
                        "Combine semantic HTML, responsive CSS, state management, and validation",
                        "Verify edge cases (empty inputs, invalid email, responsive mobile view)",
                        "Prepare a clear README.md for trainer evaluation and your portfolio",
                    ],
                    "narration": (
                        f"Congratulations on reaching Task 5, the capstone project for {course_title}. "
                        "Here you combine every skill from Tasks 1 through 4 into one cohesive, multi-folder "
                        "web application that you can proudly showcase in your portfolio."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "Capstone Architecture & Folder Plan",
                    "subtitle": "Trainers evaluate structure, working flows, and documentation",
                    "bullets": [
                        ("src/index.html (35% Architecture)", "Clean semantic layout with header, main workspace, responsive styling, and footer."),
                        ("src/components/ (40% Functionality)", "Modular JavaScript files handling state, filtering, validation, and user interactions."),
                        ("README.md (25% Documentation)", "Clear overview of features, folder layout, how to run, and optional GitHub/Live links."),
                    ],
                    "narration": (
                        "Trainers review your capstone across three areas. "
                        "Thirty-five percent is architecture and responsive layout. "
                        "Forty percent is working functionality — state updates, validation, and clean error handling. "
                        "And twenty-five percent is documentation inside your README file."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Sample Capstone Structure",
                    "subtitle": "Keep files focused and clearly named",
                    "code_title": "project-tree.txt",
                    "code": (
                        "my-web-capstone/\n"
                        "├── src/\n"
                        "│   ├── index.html          # Main semantic UI & responsive styles\n"
                        "│   └── components/\n"
                        "│       ├── state.js        # Immutable data & filter helpers\n"
                        "│       ├── validate.js     # Form & input validation\n"
                        "│       └── app.js          # App entry point & event wiring\n"
                        "└── README.md               # Architecture, features & run guide"
                    ),
                    "note_title": "PRO TIP",
                    "note": "If you also push your capstone to GitHub or deploy it to Vercel/Netlify, paste those URLs in the submission form!",
                    "narration": (
                        "Here is a clean capstone folder layout. Separating state, validation, and UI wiring into "
                        "small focused files makes your project look like real production code. "
                        "And if you deploy it or push it to GitHub, include those links when you submit."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Final Capstone Checklist",
                    "bullets": [
                        "Multi-folder structure with src/components/ and README.md complete",
                        "Working interactive flow with input validation and clean UI feedback",
                        "Zero console or runtime errors when previewing / running",
                        "Optional GitHub repo & live demo URLs attached to submission",
                    ],
                    "cta": "Submit your Capstone — once approved by a Trainer, you reach 100% completion!",
                    "narration": (
                        "Check every item on this final list: multi-folder structure, working interactive flows with validation, "
                        "zero errors, and a clear README. Once your trainer approves Task 5, your course progress hits one hundred percent. "
                        "Happy coding!"
                    ),
                },
            ],
        },
    ]


def get_java_tasks(course_title: str):
    return [
        {
            "task_num": 1,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "JAVA ROADMAP • STEP 1 OF 5",
                    "title": "Core Java OOP & Class Design",
                    "subtitle": f"Master encapsulation, constructors, overloading vs overriding, and clean classes for {course_title}.",
                    "bullets": [
                        "Apply the 4 OOP pillars: Encapsulation, Inheritance, Polymorphism, Abstraction",
                        "Protect object state with private fields and controlled methods",
                        "Distinguish method overloading from method overriding",
                        "Complete and run ExerciseSolution.java using javac/java",
                    ],
                    "narration": (
                        f"Welcome to Task 1 of {course_title}: Core Java OOP and Class Design. "
                        "In this lecture, we cover the four pillars of object-oriented programming, "
                        "why encapsulation uses private fields, the difference between overloading and overriding, "
                        "why String is immutable in Java, and how to complete ExerciseSolution dot java."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "Key OOP Concepts for Task 1",
                    "subtitle": "Everything needed to answer your written fundamentals questions clearly",
                    "bullets": [
                        ("Encapsulation & Private Fields", "Declaring fields private hides internal state and forces callers to use constructors or methods where you can validate inputs."),
                        ("Overloading vs Overriding", "Overloading means same method name with different parameters in the same class. Overriding means a subclass redefines a parent method with the same signature."),
                        ("Why String is Immutable", "Immutability keeps Strings thread-safe, enables the String pool for memory reuse, and protects security-sensitive values like URLs and passwords."),
                    ],
                    "narration": (
                        "First, encapsulation protects your object's internal data by marking fields private "
                        "and exposing clean methods. Second, method overloading uses different parameter lists in the same class, "
                        "while overriding lets a subclass replace a parent class method. "
                        "Third, Java Strings are immutable so they are thread-safe, safe to cache in the String pool, "
                        "and safe to pass around without unexpected modification."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: ExerciseSolution.java",
                    "subtitle": "Customize the greet() method and remove the // TODO: comment",
                    "code_title": "ExerciseSolution.java",
                    "code": (
                        "public class ExerciseSolution {\n"
                        "    private final String courseName;\n\n"
                        "    public ExerciseSolution(String courseName) {\n"
                        "        this.courseName = courseName;\n"
                        "    }\n\n"
                        "    public String greet(String student) {\n"
                        "        // TODO: Customize your greeting output\n"
                        "        return \"Welcome to \" + courseName + \", \" + student + \"!\";\n"
                        "    }\n\n"
                        "    public static void main(String[] args) {\n"
                        "        ExerciseSolution ex = new ExerciseSolution(\"" + course_title + "\");\n"
                        "        System.out.println(ex.greet(\"Developer\"));\n"
                        "    }\n"
                        "}"
                    ),
                    "note_title": "ENCAPSULATION IN ACTION",
                    "note": "Notice courseName is private final — it can only be set once inside the constructor, keeping the object state safe.",
                    "narration": (
                        "Look at ExerciseSolution dot java. Notice courseName is declared private final "
                        "and assigned inside the constructor. That is encapsulation in action. "
                        "Your job is to customize the greeting message inside greet, remove the TODO comment, "
                        "and run the class in your Mavrista workspace."
                    ),
                },
                {
                    "kind": "output",
                    "title": "Completed Solution & Expected Output",
                    "code_title": "ExerciseSolution.java",
                    "code": (
                        "    public String greet(String student) {\n"
                        "        return \"Welcome to \" + courseName + \", \" + student + \"! Happy Java coding!\";\n"
                        "    }\n\n"
                        "    public static void main(String[] args) {\n"
                        "        ExerciseSolution ex = new ExerciseSolution(\"" + course_title + "\");\n"
                        "        System.out.println(ex.greet(\"Aarav\"));\n"
                        "    }"
                    ),
                    "output": (
                        "Welcome to " + course_title + ", Aarav! Happy Java coding!"
                    ),
                    "narration": (
                        "Once you customize greet and click Run Code, Mavrista compiles with javac and runs java behind the scenes. "
                        "You will see your personalized greeting printed cleanly in the Output Console."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 1 Submission Checklist",
                    "bullets": [
                        "Answer the OOP questions (encapsulation, overloading vs overriding, String)",
                        "Customize greet() inside ExerciseSolution.java",
                        "Remove the // TODO: placeholder comment",
                        "Click Run Code and verify clean javac/java output",
                    ],
                    "narration": (
                        "Check all four items before submitting Task 1: answer the OOP questions, "
                        "customize greet, remove the TODO comment, and run the code to verify zero compiler errors. "
                        "Then submit for trainer review!"
                    ),
                },
            ],
        },
        {
            "task_num": 2,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "JAVA ROADMAP • STEP 2 OF 5",
                    "title": "Collections, Streams & Filtering",
                    "subtitle": "Process dynamic data declaratively using List, Set, Map, and the Java Stream API.",
                    "bullets": [
                        "Choose between List, Set, and Map based on data access needs",
                        "Explain why HashMap gives fast O(1) key-based lookups",
                        "Chain filter(), sorted(), and toList() cleanly with Java Streams",
                        "Complete and run StreamExercise.java",
                    ],
                    "narration": (
                        f"Welcome to Task 2 of {course_title}: Collections, Streams, and Filtering. "
                        "We will compare List, Set, and Map, explain when to pick a HashMap over an ArrayList, "
                        "and walk through StreamExercise dot java."
                    ),
                },
                {
                    "kind": "compare",
                    "title": "ArrayList vs HashMap",
                    "subtitle": "Pick the right collection for the job — performance matters!",
                    "mono": False,
                    "left": (
                        "Use ArrayList When...",
                        [
                            "• Order matters and duplicates are allowed",
                            "• You loop over all items in sequence",
                            "• Searching by value takes O(n) linear time",
                            "• Example: list of exam scores or task items",
                        ],
                    ),
                    "right": (
                        "Use HashMap When...",
                        [
                            "• You look up records by a unique key",
                            "• Key lookup is fast O(1) average time",
                            "• Keys must be unique (values can repeat)",
                            "• Example: studentId → Student profile",
                        ],
                    ),
                    "narration": (
                        "Use an ArrayList when order matters and you iterate through items, like a list of scores. "
                        "Use a HashMap when you need instant key-to-value lookup, like finding a student by their ID. "
                        "HashMap lookup is constant time on average, whereas scanning an ArrayList gets slower as the list grows."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: StreamExercise.java",
                    "subtitle": "Use the Stream API to filter passing scores and sort them ascending",
                    "code_title": "StreamExercise.java",
                    "code": (
                        "import java.util.List;\n\n"
                        "public class StreamExercise {\n"
                        "    public static void main(String[] args) {\n"
                        "        List<Integer> scores = List.of(45, 78, 92, 61, 88, 30);\n"
                        "        // TODO: Filter scores >= 60 and sort them ascending\n"
                        "        List<Integer> passed = scores.stream()\n"
                        "                .filter(s -> s >= 60)\n"
                        "                .sorted()\n"
                        "                .toList();\n"
                        "        System.out.println(\"Passed scores: \" + passed);\n"
                        "    }\n"
                        "}"
                    ),
                    "note_title": "WHY STREAMS ARE GREAT",
                    "note": "Streams are declarative and never mutate the original scores list — making code shorter, clearer, and safer.",
                    "narration": (
                        "In StreamExercise dot java, the stream pipeline reads almost like plain English: "
                        "take scores, filter those greater than or equal to sixty, sort them ascending, and collect into a new list. "
                        "The original immutable List dot of stays untouched. Remember to remove the TODO comment before submitting."
                    ),
                },
                {
                    "kind": "output",
                    "title": "Expected Console Output",
                    "code_title": "StreamExercise.java",
                    "code": (
                        "List<Integer> scores = List.of(45, 78, 92, 61, 88, 30);\n"
                        "List<Integer> passed = scores.stream()\n"
                        "        .filter(s -> s >= 60)\n"
                        "        .sorted()\n"
                        "        .toList();\n"
                        "System.out.println(\"Passed scores: \" + passed);"
                    ),
                    "output": (
                        "Passed scores: [61, 78, 88, 92]"
                    ),
                    "narration": (
                        "When you click Run Code, scores forty-five and thirty are filtered out, "
                        "and the remaining four passing scores appear neatly sorted in ascending order: sixty-one, seventy-eight, eighty-eight, ninety-two."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 2 Submission Checklist",
                    "bullets": [
                        "Explain HashMap vs ArrayList and Stream API benefits",
                        "Run filter() + sorted() + toList() without modifying the source list",
                        "Remove the // TODO: placeholder comment",
                        "Click Run Code and verify [61, 78, 88, 92] prints cleanly",
                    ],
                    "narration": (
                        "Verify all four items for Task 2: answer the two collection questions, "
                        "keep the stream pipeline clean, remove the TODO comment, and confirm the sorted passing scores print cleanly."
                    ),
                },
            ],
        },
        {
            "task_num": 3,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "JAVA ROADMAP • STEP 3 OF 5",
                    "title": "Exception Handling & Validation Logic",
                    "subtitle": "Write defensive Java code that rejects invalid inputs clearly instead of crashing.",
                    "bullets": [
                        "Understand checked vs unchecked exceptions in Java",
                        "Use try-with-resources to prevent leaked files and DB connections",
                        "Validate inputs early with clear guard clauses",
                        "Test both valid and invalid emails in ValidationExercise.java",
                    ],
                    "narration": (
                        f"Welcome to Task 3 of {course_title}: Exception Handling and Validation Logic. "
                        "Defensive coding stops bad data before it corrupts your system. "
                        "We will compare checked and unchecked exceptions, review try-with-resources, "
                        "and walk through ValidationExercise dot java."
                    ),
                },
                {
                    "kind": "compare",
                    "title": "Checked vs Unchecked Exceptions",
                    "subtitle": "Know when the compiler forces you to handle an error",
                    "mono": False,
                    "left": (
                        "Checked Exceptions",
                        [
                            "• Verified at compile time by javac",
                            "• Must handle with try/catch or throws",
                            "• Recoverable external conditions",
                            "• Examples: IOException, SQLException",
                        ],
                    ),
                    "right": (
                        "Unchecked Exceptions",
                        [
                            "• Extend RuntimeException",
                            "• Checked at runtime, not compile time",
                            "• Programming bugs or bad arguments",
                            "• Examples: IllegalArgumentException, NullPointerException",
                        ],
                    ),
                    "narration": (
                        "Checked exceptions like IOException are enforced by the Java compiler, so you must catch or declare them. "
                        "Unchecked exceptions extend RuntimeException, such as IllegalArgumentException or NullPointerException, "
                        "and typically signal bad arguments or programming mistakes."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "Why try-with-resources Matters",
                    "subtitle": "Never leak open files, streams, or database connections",
                    "bullets": [
                        ("Automatic Cleanup", "Any class implementing AutoCloseable placed inside try(...) is closed automatically — even when an exception occurs."),
                        ("Cleaner Than finally", "Eliminates repetitive null checks and nested try/catch blocks inside finally clauses."),
                        ("Production Safety", "Prevents exhausting your database connection pool under heavy traffic or repeated errors."),
                    ],
                    "narration": (
                        "Always use try-with-resources for files and database connections. "
                        "Java automatically calls close on every resource when the try block finishes, "
                        "even if an exception is thrown. That keeps code cleaner and prevents connection leaks in production."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: ValidationExercise.java",
                    "subtitle": "Catch IllegalArgumentException when testing an invalid email so the program exits cleanly",
                    "code_title": "ValidationExercise.java",
                    "code": (
                        "public class ValidationExercise {\n"
                        "    public static void validateEmail(String email) {\n"
                        "        if (email == null || !email.contains(\"@\")) {\n"
                        "            throw new IllegalArgumentException(\"Invalid email format\");\n"
                        "        }\n"
                        "    }\n\n"
                        "    public static void main(String[] args) {\n"
                        "        // TODO: Test both a valid email and an invalid email\n"
                        "        validateEmail(\"student@mavrista.com\");\n"
                        "        System.out.println(\"Email validated cleanly!\");\n"
                        "    }\n"
                        "}"
                    ),
                    "note_title": "TIP",
                    "note": "Wrap the invalid email call in try { ... } catch (IllegalArgumentException e) { ... } so you prove it is caught cleanly!",
                    "narration": (
                        "In ValidationExercise dot java, validateEmail throws an IllegalArgumentException "
                        "when the email is null or missing an at symbol. "
                        "Inside main, keep the valid email check, then wrap an invalid email call in a try-catch block "
                        "so your program prints the error message cleanly without crashing."
                    ),
                },
                {
                    "kind": "output",
                    "title": "Completed Solution & Expected Output",
                    "code_title": "ValidationExercise.java",
                    "code": (
                        "        validateEmail(\"student@mavrista.com\");\n"
                        "        System.out.println(\"Valid email accepted!\");\n"
                        "        try {\n"
                        "            validateEmail(\"not-an-email\");\n"
                        "        } catch (IllegalArgumentException e) {\n"
                        "            System.out.println(\"Caught expected error: \" + e.getMessage());\n"
                        "        }"
                    ),
                    "output": (
                        "Valid email accepted!\n"
                        "Caught expected error: Invalid email format"
                    ),
                    "narration": (
                        "Look at the console output: the valid email succeeds, and the invalid email is caught cleanly "
                        "with a clear diagnostic message. That is safe, predictable Java validation."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 3 Submission Checklist",
                    "bullets": [
                        "Explain checked vs unchecked exceptions and try-with-resources",
                        "Test BOTH a valid email and an invalid email safely",
                        "Remove the // TODO: placeholder comment",
                        "Click Run Code and verify both messages print with exit code 0",
                    ],
                    "narration": (
                        "Before submitting Task 3, answer both theory questions, test both valid and invalid emails, "
                        "remove the TODO comment, and run the code to confirm exit code zero. Then submit!"
                    ),
                },
            ],
        },
        {
            "task_num": 4,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "JAVA ROADMAP • STEP 4 OF 5",
                    "title": "Layered Java Service Mini-Project",
                    "subtitle": "Organize a multi-class Java project inside the Mavrista Codespace and compile it live.",
                    "bullets": [
                        "Separate data model (src/TaskItem.java) from entry point (src/Main.java)",
                        "Compile and run multiple Java files together with Run Project",
                        "Add clean helper methods, validation, and sample records",
                        "Document build and run instructions in README.md",
                    ],
                    "narration": (
                        f"Welcome to Task 4 of {course_title}: building a Layered Java Service Mini-Project "
                        "inside the Mavrista Codespace. Real Java backends split responsibilities into separate classes "
                        "instead of cramming everything into Main."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Mini-Project Structure",
                    "subtitle": "Clean separation makes multi-class Java easy to test and extend",
                    "code_title": "project-tree.txt",
                    "code": (
                        "java-mini-project/\n"
                        "├── src/\n"
                        "│   ├── TaskItem.java       # Model class with private fields & getters\n"
                        "│   └── Main.java           # Entry point that creates & prints items\n"
                        "└── README.md               # Overview, features & run steps"
                    ),
                    "note_title": "TRY EXTENDING IT",
                    "note": "Add a status filter using Java Streams or a TaskService.java class to store and validate items!",
                    "narration": (
                        "Your Codespace starts with src slash TaskItem dot java for your model class, "
                        "src slash Main dot java as the entry point, and README dot md for documentation. "
                        "Try adding a TaskService class to practice clean layered design."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 4 Mini-Project Checklist",
                    "bullets": [
                        "Keep model class (TaskItem.java) separate from Main.java",
                        "Click Run Project in Codespace to verify multi-file compilation",
                        "Handle invalid/empty inputs gracefully",
                        "Document your classes and sample output in README.md",
                    ],
                    "narration": (
                        "Before submitting Task 4, click Run Project in your Codespace to verify multi-file compilation succeeds cleanly, "
                        "confirm your README explains the project, and then submit for trainer review."
                    ),
                },
            ],
        },
        {
            "task_num": 5,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "JAVA ROADMAP • STEP 5 OF 5",
                    "title": "Enterprise Java Capstone",
                    "subtitle": f"Combine OOP, Collections, Streams, and validation into a portfolio-ready {course_title} system.",
                    "bullets": [
                        "Organize a layered structure (src/model/, src/service/, src/Main.java)",
                        "Use Streams and Collections for filtering, sorting, and summaries",
                        "Validate inputs with explicit IllegalArgumentException checks",
                        "Complete README.md with architecture notes and sample output",
                    ],
                    "narration": (
                        f"Congratulations on reaching Task 5, the capstone project for {course_title}. "
                        "Here you combine OOP, collections, streams, and defensive exception handling "
                        "into a clean, layered Java application ready for trainer approval."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Layered Capstone Architecture",
                    "subtitle": "Model → Service → Main mirrors real Spring Boot / Enterprise Java apps",
                    "code_title": "project-tree.txt",
                    "code": (
                        "java-capstone/\n"
                        "├── src/\n"
                        "│   ├── model/              # Entity classes (private fields + constructors)\n"
                        "│   ├── service/            # Business logic, validation & Streams\n"
                        "│   └── Main.java           # Demo runner & printed report\n"
                        "└── README.md               # Architecture, test cases & sample output"
                    ),
                    "note_title": "EVALUATION FOCUS",
                    "note": "Trainers check clean separation of concerns, exception-safe validation, stream usage, and thorough README docs.",
                    "narration": (
                        "Separating model, service, and Main mirrors how real enterprise Java and Spring Boot applications are organized. "
                        "Include sample test runs in your README so trainers can verify your work quickly."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Final Java Capstone Checklist",
                    "bullets": [
                        "Layered folders (model/, service/, Main.java) and README.md ready",
                        "Uses OOP encapsulation, Streams/Collections, and input validation",
                        "Compiles and runs with zero errors in Codespace",
                        "Optional GitHub repo URL attached for your portfolio",
                    ],
                    "cta": "Submit your Capstone — once approved by a Trainer, you reach 100% completion!",
                    "narration": (
                        "Check every item on the final list: layered folders, OOP and Streams, safe validation, "
                        "zero compile errors, and a clear README. Once approved by your trainer, "
                        "you reach one hundred percent completion. Congratulations!"
                    ),
                },
            ],
        },
    ]


def get_data_science_tasks(course_title: str):
    return [
        {
            "task_num": 1,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "DATA SCIENCE & AI ROADMAP • STEP 1 OF 5",
                    "title": "Data Cleaning & Exploratory Analysis (EDA)",
                    "subtitle": f"Inspect raw datasets, handle missing values, and compute summary KPIs in Python for {course_title}.",
                    "bullets": [
                        "Why raw data must be cleaned before training any ML model",
                        "Choose median vs mean imputation based on outliers",
                        "Compute count, min, max, and average safely in Python",
                        "Complete and run clean_and_summarize(raw_scores)",
                    ],
                    "narration": (
                        f"Welcome to Task 1 of {course_title}: Data Cleaning and Exploratory Data Analysis. "
                        "Real-world datasets always contain missing values, duplicates, and outliers. "
                        "In this lecture, we explain why cleaning comes first, when to pick median over mean imputation, "
                        "and how to complete clean and summarize in Python."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "EDA Concepts for Task 1",
                    "subtitle": "Core theory needed for your written answers",
                    "bullets": [
                        ("Why Clean Before Modeling?", "Dirty or missing values bias averages, break algorithms, and cause models to learn noise instead of real patterns — garbage in, garbage out."),
                        ("Median vs Mean Imputation", "Use the median when data is skewed or contains extreme outliers (like one huge salary). Use the mean only for roughly symmetric distributions."),
                        ("What Is an Outlier?", "An unusually high or low data point that can pull the mean sharply away from typical values and distort summary statistics."),
                    ],
                    "narration": (
                        "Remember: garbage in means garbage out. Always inspect your dataset before training a model. "
                        "If a dataset has extreme outliers — like one billionaire inside a list of normal salaries — "
                        "the mean gets pulled way up, so the median gives a much fairer replacement value."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: clean_and_summarize()",
                    "subtitle": "Filter out None values and compute count, min, max, and rounded average",
                    "code_title": "task1_eda.py",
                    "code": (
                        "raw_scores = [78, None, 92, 65, None, 88, 100]\n\n"
                        "def clean_and_summarize(values):\n"
                        "    clean = [v for v in values if v is not None]\n"
                        "    # TODO: Compute average score rounded to 2 decimals\n"
                        "    avg = round(sum(clean) / len(clean), 2)\n"
                        "    return {'count': len(clean), 'min': min(clean), 'max': max(clean), 'avg': avg}\n\n"
                        "print('EDA Summary:', clean_and_summarize(raw_scores))"
                    ),
                    "note_title": "WATCH OUT",
                    "note": "Check your code works when None values are removed and remember to delete the # TODO: comment before submitting.",
                    "narration": (
                        "Look at clean and summarize in Python. The list comprehension strips out every None value first, "
                        "so sum, min, max, and len all operate strictly on valid numbers. "
                        "Round the average to two decimal places, remove the TODO comment, and run the script."
                    ),
                },
                {
                    "kind": "output",
                    "title": "Expected Python Output",
                    "code_title": "task1_eda.py",
                    "code": (
                        "raw_scores = [78, None, 92, 65, None, 88, 100]\n"
                        "print('EDA Summary:', clean_and_summarize(raw_scores))"
                    ),
                    "output": (
                        "EDA Summary: {'count': 5, 'min': 65, 'max': 100, 'avg': 84.6}"
                    ),
                    "narration": (
                        "With the two None entries removed, five valid scores remain: min sixty-five, max one hundred, "
                        "and an average of eighty-four point six."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 1 Submission Checklist",
                    "bullets": [
                        "Answer at least 2 EDA questions (cleaning, median vs mean, outliers)",
                        "Complete clean_and_summarize() with rounded average",
                        "Remove the # TODO: placeholder comment",
                        "Click Run Code and verify count=5, min=65, max=100, avg=84.6",
                    ],
                    "narration": (
                        "Double-check all four items before submitting Task 1: answer the EDA questions, "
                        "verify your rounded average, remove the TODO comment, and run the code to confirm the exact summary dictionary."
                    ),
                },
            ],
        },
        {
            "task_num": 2,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "DATA SCIENCE & AI ROADMAP • STEP 2 OF 5",
                    "title": "Feature Scaling & Normalization",
                    "subtitle": "Normalize numeric features with Min-Max scaling so ML models train fairly and converge faster.",
                    "bullets": [
                        "Why large-range features (salary) dominate small features (age)",
                        "Apply the Min-Max formula: (x - min_x) / (max_x - min_x)",
                        "Guard against zero-division when max_x equals min_x",
                        "Complete and run min_max_scale(sample) in Python",
                    ],
                    "narration": (
                        f"Welcome to Task 2 of {course_title}: Feature Scaling and Normalization. "
                        "If one column ranges from twenty to sixty and another ranges from ten thousand to one hundred thousand, "
                        "distance-based models get dominated by the bigger number. Scaling puts every feature on equal footing."
                    ),
                },
                {
                    "kind": "compare",
                    "title": "Raw Features vs Min-Max Scaled",
                    "subtitle": "Every normalized value maps cleanly into the [0.0, 1.0] range",
                    "mono": True,
                    "left": (
                        "Raw Scale (Unbalanced)",
                        [
                            "age    = [22, 30, 45]",
                            "salary = [25000, 60000, 120000]",
                            "",
                            "Salary dominates Euclidean",
                            "distance in KNN & SVM!",
                        ],
                    ),
                    "right": (
                        "Min-Max Scaled [0.0 - 1.0]",
                        [
                            "age    = [0.0, 0.348, 1.0]",
                            "salary = [0.0, 0.368, 1.0]",
                            "",
                            "Both features contribute",
                            "equally to the model!",
                        ],
                    ),
                    "narration": (
                        "Look at how age and salary compare before and after Min-Max scaling. "
                        "Before scaling, salary is thousands of times larger than age. "
                        "After scaling, both sit cleanly between zero and one, so distance-based algorithms like KNN and SVM treat them fairly."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: min_max_scale()",
                    "subtitle": "Return normalized values rounded to 3 decimals and guard against hi == lo",
                    "code_title": "task2_scaling.py",
                    "code": (
                        "def min_max_scale(values):\n"
                        "    lo, hi = min(values), max(values)\n"
                        "    if hi == lo:\n"
                        "        return [0.0 for _ in values]\n"
                        "    # TODO: Return normalized values between 0.0 and 1.0\n"
                        "    return [round((x - lo) / (hi - lo), 3) for x in values]\n\n"
                        "sample = [20, 40, 60, 80, 100]\n"
                        "print('Scaled:', min_max_scale(sample))"
                    ),
                    "note_title": "EDGE CASE CHECK",
                    "note": "If all numbers are equal (hi == lo), dividing by (hi - lo) would throw ZeroDivisionError — returning [0.0, ...] keeps it safe!",
                    "narration": (
                        "Notice the guard clause checking if hi equals lo. Without it, a constant feature column would cause a ZeroDivisionError. "
                        "Remove the TODO comment and run the script to confirm the normalized output."
                    ),
                },
                {
                    "kind": "output",
                    "title": "Expected Python Output",
                    "code_title": "task2_scaling.py",
                    "code": (
                        "sample = [20, 40, 60, 80, 100]\n"
                        "print('Scaled:', min_max_scale(sample))"
                    ),
                    "output": (
                        "Scaled: [0.0, 0.25, 0.5, 0.75, 1.0]"
                    ),
                    "narration": (
                        "Evenly spaced values from twenty to one hundred map cleanly to zero, zero point two five, zero point five, zero point seven five, and one."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 2 Submission Checklist",
                    "bullets": [
                        "Explain why KNN/SVM need scaling and what happens when max == min",
                        "Implement Min-Max scaling with zero-division protection",
                        "Remove the # TODO: placeholder comment",
                        "Click Run Code and verify [0.0, 0.25, 0.5, 0.75, 1.0]",
                    ],
                    "narration": (
                        "Verify all four items for Task 2 before submitting: answer both questions, "
                        "keep zero-division protection, remove the TODO comment, and confirm the scaled output prints cleanly."
                    ),
                },
            ],
        },
        {
            "task_num": 3,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "DATA SCIENCE & AI ROADMAP • STEP 3 OF 5",
                    "title": "Model Evaluation & Confusion Matrix Metrics",
                    "subtitle": "Evaluate classification models properly with Accuracy, Precision, Recall, and F1 Score.",
                    "bullets": [
                        "Why Accuracy misleads on imbalanced datasets (e.g. 95% non-fraud)",
                        "Calculate TP, FP, FN, TN, Precision, Recall, and F1 Score",
                        "Distinguish overfitting from underfitting",
                        "Complete and run evaluate(y_true, y_pred) in Python",
                    ],
                    "narration": (
                        f"Welcome to Task 3 of {course_title}: Model Evaluation and Confusion Matrix Metrics. "
                        "Accuracy alone can hide terrible model behavior on imbalanced data. "
                        "In this lesson, you will learn Precision, Recall, F1 score, overfitting vs underfitting, and train-test splits."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "Key Evaluation Concepts",
                    "subtitle": "Essential metrics every Data Scientist must master",
                    "bullets": [
                        ("Why Accuracy Lies", "If 95% of transactions are legitimate, a lazy model predicting 'not fraud' every time gets 95% accuracy while catching ZERO fraud."),
                        ("Precision vs Recall & F1", "Precision = TP / (TP + FP). Recall = TP / (TP + FN). F1 is their harmonic mean: 2 * P * R / (P + R)."),
                        ("Overfitting vs Underfitting", "Overfitting memorizes training noise and fails on new data. Underfitting is too simple to learn even the training pattern."),
                    ],
                    "narration": (
                        "Suppose only five percent of transactions are fraudulent. A dumb model that always predicts legitimate "
                        "scores ninety-five percent accuracy — yet catches zero fraud! "
                        "That is why we track Precision, Recall, and their harmonic mean, the F1 score. "
                        "And we always split data into training and testing sets to detect overfitting early."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: Add F1 Score",
                    "subtitle": "Extend evaluate(actual, pred) to compute and return the F1 score",
                    "code_title": "task3_metrics.py",
                    "code": (
                        "def evaluate(actual, pred):\n"
                        "    tp = sum(1 for a, p in zip(actual, pred) if a == 1 and p == 1)\n"
                        "    fp = sum(1 for a, p in zip(actual, pred) if a == 0 and p == 1)\n"
                        "    fn = sum(1 for a, p in zip(actual, pred) if a == 1 and p == 0)\n"
                        "    tn = sum(1 for a, p in zip(actual, pred) if a == 0 and p == 0)\n"
                        "    accuracy = round((tp + tn) / len(actual), 3)\n"
                        "    precision = round(tp / (tp + fp), 3) if (tp + fp) else 0\n"
                        "    recall = round(tp / (tp + fn), 3) if (tp + fn) else 0\n"
                        "    # TODO: Add F1 score calculation\n"
                        "    return {'accuracy': accuracy, 'precision': precision, 'recall': recall}"
                    ),
                    "note_title": "F1 FORMULA",
                    "note": "f1 = round(2 * precision * recall / (precision + recall), 3) if (precision + recall) else 0",
                    "narration": (
                        "Add the F1 calculation right below recall, guarding against division by zero when both precision and recall are zero. "
                        "Include 'f1': f1 in the returned dictionary and remove the TODO comment."
                    ),
                },
                {
                    "kind": "output",
                    "title": "Expected Python Output",
                    "code_title": "task3_metrics.py",
                    "code": (
                        "f1 = round(2 * precision * recall / (precision + recall), 3) if (precision + recall) else 0\n"
                        "return {'accuracy': accuracy, 'precision': precision, 'recall': recall, 'f1': f1}"
                    ),
                    "output": (
                        "Metrics: {'accuracy': 0.75, 'precision': 0.75, 'recall': 0.75, 'f1': 0.75}"
                    ),
                    "narration": (
                        "On this balanced sample, TP equals three, FP equals one, FN equals one, and TN equals three, "
                        "giving zero point seven five for accuracy, precision, recall, and F1 score."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 3 Submission Checklist",
                    "bullets": [
                        "Answer all 3 evaluation questions (imbalance, overfitting, train/test split)",
                        "Add the F1 score calculation safely inside evaluate()",
                        "Remove the # TODO: placeholder comment",
                        "Click Run Code and verify accuracy, precision, recall, and f1 print",
                    ],
                    "narration": (
                        "Double-check all four items for Task 3: answer the three evaluation questions, "
                        "add F1 score with zero-division safety, remove the TODO comment, and verify the output dictionary."
                    ),
                },
            ],
        },
        {
            "task_num": 4,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "DATA SCIENCE & AI ROADMAP • STEP 4 OF 5",
                    "title": "Data Pipeline & Analytics Script",
                    "subtitle": "Build your assigned random topic pipeline inside the Mavrista Codespace using Python CSV tools.",
                    "bullets": [
                        "Check your task header for your unique Assigned Mini-Project Topic",
                        "Organize data/sales.csv, src/pipeline.py, and README.md cleanly",
                        "Use csv.DictReader and defaultdict to aggregate grouped KPIs",
                        "Document key insights and data quality checks in README.md",
                    ],
                    "narration": (
                        f"Welcome to Task 4 of {course_title}. Check your task header for your uniquely assigned mini-project topic. "
                        "You will organize data files separately from your Python pipeline script, compute grouped KPIs, "
                        "and summarize your findings cleanly in README dot md."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Pipeline Pattern",
                    "subtitle": "Adapt data/ and src/pipeline.py to match your assigned domain topic",
                    "code_title": "src/pipeline.py",
                    "code": (
                        "import csv\n"
                        "from collections import defaultdict\n\n"
                        "totals = defaultdict(int)\n"
                        "with open('data/sales.csv', newline='') as f:\n"
                        "    for row in csv.DictReader(f):\n"
                        "        totals[row['region']] += int(row['revenue'])\n\n"
                        "print('Revenue by Region:', dict(totals))"
                    ),
                    "note_title": "MAKE IT UNIQUE",
                    "note": "Handle missing/bad rows safely (try/except ValueError) and print at least 2 meaningful KPIs for your assigned topic!",
                    "narration": (
                        "Here is the starter CSV pipeline pattern using DictReader and defaultdict. "
                        "Adapt the columns and data rows to match your assigned topic, handle bad or missing rows gracefully, "
                        "and click Run Project to test."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 4 Pipeline Checklist",
                    "bullets": [
                        "Implement dataset & KPIs matching your assigned Mini-Project topic",
                        "Keep data CSV under data/ and script under src/pipeline.py",
                        "Click Run Project and verify zero errors with clean KPI output",
                        "Summarize findings and limitations in README.md",
                    ],
                    "narration": (
                        "Verify your assigned topic is reflected in the data, script, and README, "
                        "run the project cleanly in your Codespace, and submit for trainer review!"
                    ),
                },
            ],
        },
        {
            "task_num": 5,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "DATA SCIENCE & AI ROADMAP • STEP 5 OF 5",
                    "title": "End-to-End ML / Analytics Capstone",
                    "subtitle": f"Build a modular, reproducible {course_title} capstone on your assigned random topic.",
                    "bullets": [
                        "Check your task header for your unique Assigned Capstone Topic",
                        "Separate preprocessing (src/preprocess.py) from modeling (src/model.py)",
                        "Print clear evaluation metrics and baseline comparisons",
                        "Write a clear methodology & conclusions report in README.md",
                    ],
                    "narration": (
                        f"Congratulations on reaching Task 5, the capstone project for {course_title}. "
                        "You will build a clean, multi-module analytics or machine learning pipeline for your assigned capstone topic, "
                        "separating preprocessing from modeling and reporting reproducible evaluation metrics."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Capstone Module Structure",
                    "subtitle": "Clean separation makes experiments reproducible and easy to review",
                    "code_title": "project-tree.txt",
                    "code": (
                        "data-science-capstone/\n"
                        "├── src/\n"
                        "│   ├── preprocess.py       # Cleaning, imputation & feature scaling\n"
                        "│   └── model.py            # Baseline/prediction & evaluation metrics\n"
                        "└── README.md               # Problem, methodology, metrics & conclusions"
                    ),
                    "note_title": "EVALUATION FOCUS",
                    "note": "Trainers review modular structure (30%), metrics & accuracy (40%), and clarity of your README report (30%).",
                    "narration": (
                        "Keeping preprocessing separate from model training and evaluation mirrors real-world data science teams. "
                        "Document your dataset assumptions, metric results, and conclusions clearly in README dot md."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Final Data Science Capstone Checklist",
                    "bullets": [
                        "Addresses your assigned unique Capstone topic thoroughly",
                        "Clean separation of src/preprocess.py and src/model.py",
                        "Runs cleanly in Codespace and prints clear evaluation metrics",
                        "README.md documents methodology, results, and limitations",
                    ],
                    "cta": "Submit your Capstone — once approved by a Trainer, you reach 100% completion!",
                    "narration": (
                        "Verify all four items on the final checklist. Once your trainer approves Task 5, "
                        "your Data Science course hits one hundred percent completion. Congratulations!"
                    ),
                },
            ],
        },
    ]


def get_python_tasks(course_title: str):
    return [
        {
            "task_num": 1,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "PYTHON ROADMAP • STEP 1 OF 5",
                    "title": "Python Functions & Data Structures",
                    "subtitle": f"Master lists, tuples, dictionaries, sets, and clean functions for {course_title}.",
                    "bullets": [
                        "Choose between list, tuple, dict, and set based on the problem",
                        "Write readable single-purpose functions using f-strings",
                        "Use enumerate() cleanly inside list comprehensions",
                        "Complete and run summarize_topics() in Python",
                    ],
                    "narration": (
                        f"Welcome to Task 1 of {course_title}: Python Functions and Data Structures. "
                        "In this lesson, we compare lists, tuples, and dictionaries, review clean Python functions "
                        "with enumerate and f-strings, and walk through summarize topics."
                    ),
                },
                {
                    "kind": "compare",
                    "title": "List vs Tuple (and When to Use Dict)",
                    "subtitle": "Core theory needed for your Task 1 answers",
                    "mono": False,
                    "left": (
                        "list [ ]  (Mutable)",
                        [
                            "• Ordered collection you can modify",
                            "• Use append(), pop(), sort() freely",
                            "• Best for dynamic sequences like tasks or scores",
                            "• Example: ['Syntax', 'OOP', 'APIs']",
                        ],
                    ),
                    "right": (
                        "tuple ( )  (Immutable)",
                        [
                            "• Ordered collection you CANNOT modify",
                            "• Safer for fixed records (RGB colors, coordinates)",
                            "• Slightly faster & usable as dict keys",
                            "• Use dict {k: v} for O(1) key-based lookup!",
                        ],
                    ),
                    "narration": (
                        "A list is mutable, so you can add, remove, or reorder elements anytime. "
                        "A tuple is immutable — once created, it cannot change, making it safer for fixed data like coordinates. "
                        "And when you need fast lookup by a named key instead of an index number, reach for a dictionary."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: summarize_topics()",
                    "subtitle": "Use enumerate() and f-strings to format a numbered course outline",
                    "code_title": "task1_python.py",
                    "code": (
                        "def summarize_topics(topics):\n"
                        "    # TODO: Customize the formatted summary output\n"
                        "    return [f'{i + 1}. {t}' for i, t in enumerate(topics)]\n\n"
                        "for line in summarize_topics(['Syntax', 'Functions', 'OOP', 'APIs']):\n"
                        "    print(line)"
                    ),
                    "note_title": "PYTHONIC TIP",
                    "note": "enumerate(topics) gives you both the index (i) and the item (t) without needing a manual counter variable.",
                    "narration": (
                        "Notice how clean this list comprehension is. Enumerate returns the index and topic together, "
                        "and the f-string formats each numbered line cleanly. Customize the format, remove the TODO comment, and run it!"
                    ),
                },
                {
                    "kind": "output",
                    "title": "Expected Python Output",
                    "code_title": "task1_python.py",
                    "code": (
                        "for line in summarize_topics(['Syntax', 'Functions', 'OOP', 'APIs']):\n"
                        "    print(line)"
                    ),
                    "output": (
                        "1. Syntax\n"
                        "2. Functions\n"
                        "3. OOP\n"
                        "4. APIs"
                    ),
                    "narration": (
                        "Running the script prints a clean numbered outline from one to four."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 1 Submission Checklist",
                    "bullets": [
                        "Explain list vs tuple and when to use a dictionary",
                        "Customize summarize_topics() cleanly",
                        "Remove the # TODO: placeholder comment",
                        "Click Run Code and verify numbered output prints cleanly",
                    ],
                    "narration": (
                        "Double-check all four items for Task 1: answer both data structure questions, "
                        "customize summarize topics, remove the TODO comment, and verify the printed output."
                    ),
                },
            ],
        },
        {
            "task_num": 2,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "PYTHON ROADMAP • STEP 2 OF 5",
                    "title": "Python OOP & Error Handling",
                    "subtitle": "Design clean classes with __init__ and handle runtime errors explicitly with try/except.",
                    "bullets": [
                        "Understand the role of __init__ and self in Python classes",
                        "Why bare except: blocks hide real bugs",
                        "Catch specific errors like ValueError or FileNotFoundError",
                        "Complete and run the TaskTracker class demo",
                    ],
                    "narration": (
                        f"Welcome to Task 2 of {course_title}: Python OOP and Error Handling. "
                        "We will cover how __init__ initializes objects, why you should never write a bare except block, "
                        "and how to complete the TaskTracker exercise."
                    ),
                },
                {
                    "kind": "bullets",
                    "title": "OOP & Safe Exception Rules",
                    "subtitle": "Key concepts for your written Task 2 answers",
                    "bullets": [
                        ("What Does __init__ Do?", "It is the constructor method called automatically when creating a new object — it sets up initial instance attributes using self."),
                        ("Why Avoid Bare except: ?", "A bare except: catches everything including KeyboardInterrupt and syntax-level typos, hiding real bugs and making debugging painful."),
                        ("Be Specific", "Catch only expected exceptions like ValueError or KeyError so unexpected errors still surface loudly during testing."),
                    ],
                    "narration": (
                        "Whenever you instantiate a Python class, __init__ runs automatically to attach initial data to self. "
                        "When handling errors, never write a bare except colon — it swallows real bugs and even blocks Control-C. "
                        "Always catch specific exception types like ValueError."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: TaskTracker",
                    "subtitle": "Track completed tasks safely inside mark_done() and remove the # TODO: comment",
                    "code_title": "task2_oop.py",
                    "code": (
                        "class TaskTracker:\n"
                        "    def __init__(self, title):\n"
                        "        self.title = title\n"
                        "        self.completed = 0\n\n"
                        "    def mark_done(self):\n"
                        "        # TODO: Track completed tasks safely\n"
                        "        self.completed += 1\n\n"
                        "tracker = TaskTracker('" + course_title + "')\n"
                        "tracker.mark_done()\n"
                        "print(tracker.title, 'completed:', tracker.completed)"
                    ),
                    "note_title": "TRY EXTENDING IT",
                    "note": "Add a mark_done(count=1) check that raises ValueError if count < 1!",
                    "narration": (
                        "Inside TaskTracker, mark_done increments self dot completed. "
                        "You can strengthen it by accepting an optional count parameter and raising a ValueError if someone passes zero or a negative number. "
                        "Remove the TODO comment and run it!"
                    ),
                },
                {
                    "kind": "output",
                    "title": "Expected Python Output",
                    "code_title": "task2_oop.py",
                    "code": (
                        "tracker = TaskTracker('" + course_title + "')\n"
                        "tracker.mark_done()\n"
                        "print(tracker.title, 'completed:', tracker.completed)"
                    ),
                    "output": (
                        course_title + " completed: 1"
                    ),
                    "narration": (
                        "The Output Console displays your tracker title and completed count of one."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 2 Submission Checklist",
                    "bullets": [
                        "Explain __init__ and why to avoid bare except: blocks",
                        "Complete mark_done() cleanly inside TaskTracker",
                        "Remove the # TODO: placeholder comment",
                        "Click Run Code and verify clean OOP output",
                    ],
                    "narration": (
                        "Verify all four checklist items for Task 2 before submitting for trainer review."
                    ),
                },
            ],
        },
        {
            "task_num": 3,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "PYTHON ROADMAP • STEP 3 OF 5",
                    "title": "Automation Logic & Unit Assertions",
                    "subtitle": "Write defensive Python helpers verified automatically with assert statements.",
                    "bullets": [
                        "Why automated assertions catch regressions when refactoring",
                        "Identify real edge cases (leading/trailing/extra spaces, empty strings)",
                        "Cleanly implement slugify(text) for URL-safe identifiers",
                        "Verify every assert passes with zero AssertionError",
                    ],
                    "narration": (
                        f"Welcome to Task 3 of {course_title}: Automation Logic and Unit Assertions. "
                        "Testing with assertions guarantees that changing your code later never silently breaks existing behavior."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: slugify(text)",
                    "subtitle": "Normalize extra spaces and verify edge cases using assert statements",
                    "code_title": "task3_asserts.py",
                    "code": (
                        "def slugify(text):\n"
                        "    # TODO: Handle extra spaces safely\n"
                        "    return text.strip().lower().replace(' ', '-')\n\n"
                        "assert slugify('Python Course') == 'python-course'\n"
                        "assert slugify('  Data Pipeline  ') == 'data-pipeline'\n"
                        "print('All assertions passed!')"
                    ),
                    "note_title": "EDGE CASE PRO TIP",
                    "note": "'-'.join(text.strip().lower().split()) handles multiple spaces between words like 'Python   Course' -> 'python-course'!",
                    "narration": (
                        "Watch out for double spaces inside a string. Replace alone would produce two hyphens in a row. "
                        "Using dash dot join with dot split automatically collapses any extra whitespace cleanly. "
                        "Remove the TODO comment and run the assertions!"
                    ),
                },
                {
                    "kind": "output",
                    "title": "Expected Python Output",
                    "code_title": "task3_asserts.py",
                    "code": (
                        "def slugify(text):\n"
                        "    return '-'.join(text.strip().lower().split())\n\n"
                        "assert slugify('Python   Course') == 'python-course'\n"
                        "print('All assertions passed!')"
                    ),
                    "output": (
                        "All assertions passed!"
                    ),
                    "narration": (
                        "When every assertion succeeds, Python exits cleanly and prints: All assertions passed!"
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 3 Submission Checklist",
                    "bullets": [
                        "Explain why assertions help during refactoring + one edge case",
                        "Handle extra spaces safely inside slugify()",
                        "Remove the # TODO: placeholder comment",
                        "Click Run Code and verify 'All assertions passed!'",
                    ],
                    "narration": (
                        "Check all four items before submitting Task 3: answer both questions, handle whitespace cleanly, "
                        "remove the TODO comment, and confirm all assertions pass."
                    ),
                },
            ],
        },
        {
            "task_num": 4,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "PYTHON ROADMAP • STEP 4 OF 5",
                    "title": "CLI Automation Mini-Project",
                    "subtitle": "Build your assigned random topic tool inside the Mavrista Codespace with modular imports.",
                    "bullets": [
                        "Check your task header for your unique Assigned Mini-Project Topic",
                        "Split reusable helpers (src/utils.py) from entry script (src/main.py)",
                        "Handle invalid inputs safely with clear messages",
                        "Document usage and sample output in README.md",
                    ],
                    "narration": (
                        f"Welcome to Task 4 of {course_title}. Check your task header for your unique assigned mini-project topic. "
                        "Split reusable helpers into src slash utils dot py, import them into src slash main dot py, "
                        "and document how to run your utility in README dot md."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Modular Python Tool Layout",
                    "subtitle": "Keep helpers reusable and entry scripts concise",
                    "code_title": "project-tree.txt",
                    "code": (
                        "python-mini-project/\n"
                        "├── src/\n"
                        "│   ├── utils.py            # Reusable helper functions & validation\n"
                        "│   └── main.py             # Entry point importing from utils\n"
                        "└── README.md               # Usage guide & sample run output"
                    ),
                    "note_title": "RUN IT LIVE",
                    "note": "Click Run Project in your Codespace to verify local imports and output execute cleanly.",
                    "narration": (
                        "Separating helpers from your main entry script keeps code easy to test and reuse. "
                        "Click Run Project to verify your imports work cleanly before submitting."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 4 Mini-Project Checklist",
                    "bullets": [
                        "Implement features matching your assigned Mini-Project topic",
                        "Keep reusable helpers inside src/utils.py and entry in src/main.py",
                        "Click Run Project and confirm zero runtime errors",
                        "Update README.md with usage instructions and sample output",
                    ],
                    "narration": (
                        "Confirm all four items before submitting Task 4 for trainer review!"
                    ),
                },
            ],
        },
        {
            "task_num": 5,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": "PYTHON ROADMAP • STEP 5 OF 5",
                    "title": "Python Backend / Automation Capstone",
                    "subtitle": f"Deliver a clean, tested multi-folder {course_title} application on your assigned capstone topic.",
                    "bullets": [
                        "Check your task header for your unique Assigned Capstone Topic",
                        "Organize src/app.py, tests/test_app.py, and README.md",
                        "Verify core workflows and edge cases with automated assertions",
                        "Document architecture, design choices, and test results",
                    ],
                    "narration": (
                        f"Congratulations on reaching Task 5, the capstone project for {course_title}. "
                        "Deliver a complete, modular Python application for your assigned capstone topic "
                        "with automated assertions inside tests and a clear README."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Capstone Folder Layout",
                    "subtitle": "Mirrors production Python services and automation packages",
                    "code_title": "project-tree.txt",
                    "code": (
                        "python-capstone/\n"
                        "├── src/\n"
                        "│   └── app.py              # Core business logic & validation\n"
                        "├── tests/\n"
                        "│   └── test_app.py         # Automated assert test checks\n"
                        "└── README.md               # Architecture, features & run steps"
                    ),
                    "note_title": "EVALUATION FOCUS",
                    "note": "Trainers check architecture (35%), correctness & test coverage (40%), and README clarity (25%).",
                    "narration": (
                        "Keeping application code under src and assertions under tests is the gold standard for Python projects. "
                        "Document how to run both your app and your tests inside README dot md."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Final Python Capstone Checklist",
                    "bullets": [
                        "Addresses your assigned unique Capstone topic completely",
                        "Clean multi-folder layout (src/, tests/, README.md)",
                        "All assertions and sample runs pass with zero errors",
                        "README.md explains modules, usage, and test results",
                    ],
                    "cta": "Submit your Capstone — once approved by a Trainer, you reach 100% completion!",
                    "narration": (
                        "Verify every item on this final checklist. Once your trainer approves Task 5, "
                        "your Python course hits one hundred percent completion. Congratulations!"
                    ),
                },
            ],
        },
    ]


def get_security_cloud_tasks(course_title: str, is_cloud: bool = False):
    domain_tag = "CLOUD COMPUTING ROADMAP" if is_cloud else "CYBERSECURITY ROADMAP"
    focus_t1 = (
        ("IaaS / PaaS / SaaS", "IaaS gives raw VMs/networks, PaaS manages the runtime, and SaaS delivers ready-to-use applications.")
        if is_cloud
        else ("CIA Triad", "Confidentiality protects secrecy, Integrity prevents unauthorized edits, and Availability keeps services online.")
    )
    focus_t1_sub = (
        "Understand cloud service models, deployment models (public/private/hybrid), and clean Python scripting."
        if is_cloud
        else "Understand the CIA Triad, least privilege, and defensive Python fundamentals."
    )
    focus_t2_sub = (
        "Handle retries, timeouts, and explicit exceptions cleanly in fault-tolerant cloud scripts."
        if is_cloud
        else "Treat every external input as untrusted and handle failures explicitly without leaking secrets."
    )
    focus_t3_sub = (
        "Validate deployment tags, resource names, and configuration rules using automated assertions."
        if is_cloud
        else "Sanitize user-supplied strings and verify security edge cases with automated assertions."
    )
    return [
        {
            "task_num": 1,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": f"{domain_tag} • STEP 1 OF 5",
                    "title": f"{course_title} Foundations & Python Basics",
                    "subtitle": focus_t1_sub,
                    "bullets": [
                        focus_t1[0] + ": " + focus_t1[1],
                        "Choose between list, tuple, dict, and set for config/audit data",
                        "Write clear helper functions using enumerate() and f-strings",
                        "Complete and run summarize_topics() in Python",
                    ],
                    "narration": (
                        f"Welcome to Task 1 of {course_title}. "
                        f"{focus_t1[1]} "
                        "In this task, you also practice Python lists, tuples, dictionaries, and clean helper functions "
                        "by completing summarize topics."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: summarize_topics()",
                    "subtitle": "Format your core roadmap topics cleanly with enumerate() and f-strings",
                    "code_title": "task1_foundations.py",
                    "code": (
                        "def summarize_topics(topics):\n"
                        "    # TODO: Customize the formatted summary output\n"
                        "    return [f'{i + 1}. {t}' for i, t in enumerate(topics)]\n\n"
                        "for line in summarize_topics(['Syntax', 'Functions', 'OOP', 'APIs']):\n"
                        "    print(line)"
                    ),
                    "note_title": "PRO TIP",
                    "note": "Customize the output format with your domain topics, remove the # TODO: comment, and run the script!",
                    "narration": (
                        "Look at summarize topics in Python. Use enumerate to number each item cleanly, "
                        "remove the TODO comment, and click Run Code to verify your output."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 1 Submission Checklist",
                    "bullets": [
                        f"Answer the fundamentals questions clearly for {course_title}",
                        "Customize summarize_topics() cleanly",
                        "Remove the # TODO: placeholder comment",
                        "Click Run Code and verify clean formatted output",
                    ],
                    "narration": (
                        "Check all four items before submitting Task 1 for trainer review."
                    ),
                },
            ],
        },
        {
            "task_num": 2,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": f"{domain_tag} • STEP 2 OF 5",
                    "title": "Defensive OOP & Error Handling",
                    "subtitle": focus_t2_sub,
                    "bullets": [
                        "Encapsulate state inside Python classes with __init__",
                        "Avoid bare except: blocks that hide real security or infra bugs",
                        "Catch specific exceptions and log safe diagnostic messages",
                        "Complete and run TaskTracker in Python",
                    ],
                    "narration": (
                        f"Welcome to Task 2 of {course_title}. {focus_t2_sub} "
                        "Never write a bare except block — always catch specific exception types so real bugs stay visible."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: TaskTracker",
                    "subtitle": "Update task state safely and guard against invalid input",
                    "code_title": "task2_safety.py",
                    "code": (
                        "class TaskTracker:\n"
                        "    def __init__(self, title):\n"
                        "        self.title = title\n"
                        "        self.completed = 0\n\n"
                        "    def mark_done(self):\n"
                        "        # TODO: Track completed tasks safely\n"
                        "        self.completed += 1\n\n"
                        "tracker = TaskTracker('" + course_title + "')\n"
                        "tracker.mark_done()\n"
                        "print(tracker.title, 'completed:', tracker.completed)"
                    ),
                    "note_title": "DEFENSIVE HABIT",
                    "note": "Validate inputs early and never leak sensitive credentials or raw stack traces to end users.",
                    "narration": (
                        "Keep mark done clean and safe, remove the TODO comment, and run the script to verify the completed count prints properly."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 2 Submission Checklist",
                    "bullets": [
                        "Explain __init__ and why bare except: blocks are risky",
                        "Complete mark_done() safely inside TaskTracker",
                        "Remove the # TODO: placeholder comment",
                        "Click Run Code and verify clean output",
                    ],
                    "narration": (
                        "Verify every item on the checklist before submitting Task 2."
                    ),
                },
            ],
        },
        {
            "task_num": 3,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": f"{domain_tag} • STEP 3 OF 5",
                    "title": "Automated Checks & Input Sanitization",
                    "subtitle": focus_t3_sub,
                    "bullets": [
                        "Design both positive and negative boundary test cases",
                        "Normalize untrusted strings safely with slugify(text)",
                        "Use assert statements to prevent regressions",
                        "Verify every assertion passes cleanly",
                    ],
                    "narration": (
                        f"Welcome to Task 3 of {course_title}. {focus_t3_sub} "
                        "Automated assertions guarantee your checks keep passing every time you refactor."
                    ),
                },
                {
                    "kind": "code",
                    "title": "Starter Exercise: slugify(text)",
                    "subtitle": "Collapse extra spaces cleanly and pass every assert check",
                    "code_title": "task3_verify.py",
                    "code": (
                        "def slugify(text):\n"
                        "    return '-'.join(text.strip().lower().split())\n\n"
                        "assert slugify('Python Course') == 'python-course'\n"
                        "assert slugify('  Data Pipeline  ') == 'data-pipeline'\n"
                        "print('All assertions passed!')"
                    ),
                    "note_title": "SANITIZATION TIP",
                    "note": "Collapsing whitespace prevents duplicate hyphens and unexpected identifier formats in cloud/security configs.",
                    "narration": (
                        "Using dash dot join with dot split handles leading, trailing, and repeated spaces safely. "
                        "Remove the TODO comment and confirm every assertion prints All assertions passed."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 3 Submission Checklist",
                    "bullets": [
                        "Explain automated assertions and input edge cases",
                        "Handle whitespace cleanly inside slugify()",
                        "Remove the # TODO: placeholder comment",
                        "Click Run Code and verify 'All assertions passed!'",
                    ],
                    "narration": (
                        "Check all four items before submitting Task 3 for trainer review."
                    ),
                },
            ],
        },
        {
            "task_num": 4,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": f"{domain_tag} • STEP 4 OF 5",
                    "title": f"{course_title} Tool Mini-Project",
                    "subtitle": "Build your unique Assigned Mini-Project Topic inside the Mavrista Codespace.",
                    "bullets": [
                        "Check your task header for your unique Assigned Mini-Project Topic",
                        "Keep reusable helpers in src/utils.py and runner in src/main.py",
                        "Validate configs/inputs cleanly with clear diagnostic messages",
                        "Document usage and sample output in README.md",
                    ],
                    "narration": (
                        f"Welcome to Task 4 of {course_title}. Check your task header for your uniquely assigned mini-project topic. "
                        "Split reusable checks into src slash utils dot py, run them from src slash main dot py, "
                        "and document usage inside README dot md."
                    ),
                },
                {
                    "kind": "checklist",
                    "title": "Task 4 Mini-Project Checklist",
                    "bullets": [
                        "Implement checks/features for your assigned Mini-Project topic",
                        "Keep helpers in src/utils.py and entry script in src/main.py",
                        "Click Run Project and verify zero runtime errors",
                        "Update README.md with usage steps and sample run output",
                    ],
                    "narration": (
                        "Run your mini-project cleanly inside the Codespace, verify the README, and submit for trainer review!"
                    ),
                },
            ],
        },
        {
            "task_num": 5,
            "slides": [
                {
                    "kind": "title",
                    "eyebrow": f"{domain_tag} • STEP 5 OF 5",
                    "title": f"{course_title} Final Capstone",
                    "subtitle": "Deliver a modular, tested capstone matching your unique Assigned Capstone Topic.",
                    "bullets": [
                        "Check your task header for your unique Assigned Capstone Topic",
                        "Organize src/app.py, tests/test_app.py, and README.md",
                        "Verify positive & negative cases with automated assertions",
                        "Summarize architecture, risks, and results in README.md",
                    ],
                    "narration": (
                        f"Congratulations on reaching Task 5, the final capstone for {course_title}. "
                        "Deliver a clean, multi-folder tool for your assigned capstone topic with automated tests "
                        "and clear documentation in README dot md. Once approved, you reach one hundred percent completion!"
                    ),
                },
                {
                    "kind": "checklist",
                    "title": f"Final {course_title} Capstone Checklist",
                    "bullets": [
                        "Addresses your assigned unique Capstone topic thoroughly",
                        "Clean multi-folder layout (src/, tests/, README.md)",
                        "All tests and sample runs pass with zero errors",
                        "README.md documents architecture, usage, and verification results",
                    ],
                    "cta": "Submit your Capstone — once approved by a Trainer, you reach 100% completion!",
                    "narration": (
                        "Verify all four items and submit your capstone for trainer approval. Congratulations!"
                    ),
                },
            ],
        },
    ]


COURSES_MAP = {
    # Programming (4)
    "python": ("Python & Backend Engineering", "Python Programming", get_python_tasks("Python Programming")),
    "java": ("Java & Backend Engineering", "Java Programming", get_java_tasks("Java Programming")),
    "sql": ("Data Analytics & SQL", "SQL", get_data_science_tasks("SQL")),
    "c-programming": ("Core Programming", "C Programming", get_java_tasks("C Programming")),

    # AI (6)
    "data-science": ("Data Science & AI", "Data Science", get_data_science_tasks("Data Science")),
    "machine-learning": ("Data Science & AI", "Machine Learning", get_data_science_tasks("Machine Learning")),
    "data-analytics": ("Data Science & AI", "Data Analytics", get_data_science_tasks("Data Analytics")),
    "generative-ai": ("Data Science & AI", "Generative AI", get_data_science_tasks("Generative AI")),
    "agentic-ai": ("Data Science & AI", "Agentic AI", get_data_science_tasks("Agentic AI")),
    "prompt-engineering": ("Data Science & AI", "Prompt Engineering", get_data_science_tasks("Prompt Engineering")),

    # Development (7)
    "fullstack-mern": ("Web & Full-Stack Development", "Full-Stack MERN Development", get_web_dev_tasks("Full-Stack MERN Development")),
    "fullstack-mean": ("Web & Full-Stack Development", "Full-Stack MEAN Development", get_web_dev_tasks("Full-Stack MEAN Development")),
    "vibe-coding": ("Web & Full-Stack Development", "Vibe Coding", get_web_dev_tasks("Vibe Coding")),
    "backend-java": ("Java & Backend Engineering", "Backend Java Development", get_java_tasks("Backend Java Development")),
    "fullstack-java": ("Java & Backend Engineering", "Full-Stack Java Development", get_java_tasks("Full-Stack Java Development")),
    "backend-python": ("Python & Backend Engineering", "Backend Python Development", get_python_tasks("Backend Python Development")),
    "fullstack-python": ("Python & Backend Engineering", "Full-Stack Python Development", get_python_tasks("Full-Stack Python Development")),

    # Visualization (3)
    "power-bi": ("Data Visualization & BI", "Power BI", get_data_science_tasks("Power BI")),
    "tableau": ("Data Visualization & BI", "Tableau", get_data_science_tasks("Tableau")),
    "ui-ux": ("Web & UI/UX Design", "UI/UX Design", get_web_dev_tasks("UI/UX Design")),

    # Security (2)
    "cybersecurity": ("Cybersecurity & Cloud", "Cybersecurity", get_security_cloud_tasks("Cybersecurity", is_cloud=False)),
    "cloud-computing": ("Cybersecurity & Cloud", "Cloud Computing", get_security_cloud_tasks("Cloud Computing", is_cloud=True)),

    # Testing (3)
    "manual-testing": ("Software Testing & QA", "Manual Testing", get_python_tasks("Manual Testing")),
    "automation-testing-java": ("Software Testing & QA", "Automation Testing (Java)", get_java_tasks("Automation Testing (Java)")),
    "automation-testing-python": ("Software Testing & QA", "Automation Testing (Python)", get_python_tasks("Automation Testing (Python)")),
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--course", help="Course slug (e.g. fullstack-mern)")
    parser.add_argument("--task", type=int, default=0, help="Optional single task number (1-5)")
    parser.add_argument("--all", action="store_true", help="Generate videos for all 25 courses (skipping existing files)")
    args = parser.parse_args()

    if args.all:
        for slug, (domain, title, tasks) in COURSES_MAP.items():
            print(f"\n=== [{slug}] {title} ===")
            for task in tasks:
                build_task_video(slug, domain, title, task, skip_existing=True)
        return

    if not args.course:
        raise SystemExit("Provide --course <slug> or --all")

    if args.course not in COURSES_MAP:
        raise SystemExit(f"Unknown course slug: {args.course}. Available: {', '.join(COURSES_MAP)}")

    domain, title, tasks = COURSES_MAP[args.course]
    if args.task:
        tasks = [t for t in tasks if t["task_num"] == args.task]
        if not tasks:
            raise SystemExit(f"Task {args.task} not found for {args.course}")

    print(f"Generating {len(tasks)} narrated lecture video(s) for '{args.course}'...")
    for task in tasks:
        build_task_video(args.course, domain, title, task)


if __name__ == "__main__":
    main()

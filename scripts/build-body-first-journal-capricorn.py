#!/usr/bin/env python3
"""Build Body-First Journal: Capricorn Season — printable PDF journal.

Run: ~/workspace/.pdfvenv/bin/python scripts/build-body-first-journal-capricorn.py
Outputs:
  public/shop/body-first-journal-capricorn-season.pdf
  public/shop/images/body-first-journal-capricorn-cover.jpg (portrait cover art)
  public/shop/images/body-first-journal-capricorn-cover-1600.jpg (square store cover)

Copy is Madison's manuscript text, kept as written. Wellness wording only —
no medical claims. The "not medical advice" footer appears on every page.
"""
import os

from PIL import Image
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak,
    Table, TableStyle, KeepTogether, HRFlowable, Image as RLImage,
)
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.graphics.shapes import Drawing, Group, Line, Ellipse, Rect, Path, Circle
from reportlab.lib.colors import HexColor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "shop")
IMG = os.path.join(OUT, "images")
os.makedirs(OUT, exist_ok=True)
os.makedirs(IMG, exist_ok=True)

# ---------------------------------------------------------------------------
# Palette & fonts — LunaAura indigo / violet / soft gold, winter-night feel
# ---------------------------------------------------------------------------
CREAM = HexColor("#FAF5E9")
CREAM_DARK = HexColor("#F3ECD8")
INDIGO = HexColor("#232052")
INDIGO_DEEP = HexColor("#17163B")
INDIGO_SOFT = HexColor("#35327A")
VIOLET = HexColor("#6D28D9")
VIOLET_SOFT = HexColor("#8B5CF6")
GOLD = HexColor("#C9A227")
GOLD_SOFT = HexColor("#D9BE6A")
GOLD_PALE = HexColor("#E8D9A0")
INK = HexColor("#2A2438")
MUTED = HexColor("#6B6486")
LAV_LIGHT = HexColor("#EFEAF7")
LAV_LINE = HexColor("#B7A6D9")
WHITE = HexColor("#FFFFFF")

FOOTER = "For self-reflection and general wellness only. Not medical advice."

FONT_DIR = "/usr/share/fonts/truetype/dejavu"
pdfmetrics.registerFont(TTFont("DejaVuSerif", os.path.join(FONT_DIR, "DejaVuSerif.ttf")))
pdfmetrics.registerFont(TTFont("DejaVuSerif-Bold", os.path.join(FONT_DIR, "DejaVuSerif-Bold.ttf")))
pdfmetrics.registerFont(TTFont("DejaVuSans", os.path.join(FONT_DIR, "DejaVuSans.ttf")))
pdfmetrics.registerFont(TTFont("DejaVuSans-Bold", os.path.join(FONT_DIR, "DejaVuSans-Bold.ttf")))
pdfmetrics.registerFontFamily("DejaVuSerif", normal="DejaVuSerif", bold="DejaVuSerif-Bold",
                              italic="DejaVuSerif", boldItalic="DejaVuSerif-Bold")
pdfmetrics.registerFontFamily("DejaVuSans", normal="DejaVuSans", bold="DejaVuSans-Bold",
                              italic="DejaVuSans", boldItalic="DejaVuSans-Bold")

SERIF = "DejaVuSerif"
SERIF_B = "DejaVuSerif-Bold"
SANS = "DejaVuSans"
SANS_B = "DejaVuSans-Bold"


# ---------------------------------------------------------------------------
# Moon-phase icons + body outline (same shapes as the Body Chart Guide)
# ---------------------------------------------------------------------------
def moon_drawing(phase, size=54, color=None, bg=None):
    gold = color if color is not None else GOLD
    cream = bg if bg is not None else CREAM
    d = Drawing(size, size)
    d.hAlign = "CENTER"
    cx = cy = size / 2.0
    r = size * 0.38
    if phase == 0:
        d.add(Circle(cx, cy, r, strokeColor=gold, fillColor=None, strokeWidth=1.6))
    elif phase == 1:
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Circle(cx + r * 0.55, cy, r * 0.92, strokeColor=None, fillColor=cream))
    elif phase == 2:
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Rect(cx - r - 2, cy - r - 2, r + 2, 2 * r + 4, strokeColor=None, fillColor=cream))
        d.add(Circle(cx, cy, r, strokeColor=gold, fillColor=None, strokeWidth=1.6))
    elif phase == 3:
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Circle(cx + r * 0.95, cy, r * 0.72, strokeColor=None, fillColor=cream))
    elif phase == 4:
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
    elif phase == 5:
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Circle(cx - r * 0.95, cy, r * 0.72, strokeColor=None, fillColor=cream))
    elif phase == 6:
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Rect(cx, cy - r - 2, r + 2, 2 * r + 4, strokeColor=None, fillColor=cream))
        d.add(Circle(cx, cy, r, strokeColor=gold, fillColor=None, strokeWidth=1.6))
    elif phase == 7:
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Circle(cx - r * 0.55, cy, r * 0.92, strokeColor=None, fillColor=cream))
    return d


def body_outline(width, height, back=False):
    s = min(width / 100.0, height / 200.0)
    d = Drawing(width, height)
    g = Group()
    g.transform = (s, 0, 0, s, 0, 0)
    lw = 2.0 / s
    limb = 4.5 / s
    g.add(Ellipse(50, 184, 12, 14, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    g.add(Rect(44, 166, 12, 9, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    torso = Path(strokeColor=INDIGO, fillColor=None, strokeWidth=lw)
    torso.moveTo(26, 166)
    torso.curveTo(30, 148, 34, 128, 36, 110)
    torso.lineTo(38, 96)
    torso.lineTo(62, 96)
    torso.lineTo(64, 110)
    torso.curveTo(66, 128, 70, 148, 74, 166)
    torso.closePath()
    g.add(torso)
    la = Line(26, 160, 17, 106, strokeColor=INDIGO, strokeWidth=limb)
    la.strokeLineCap = 1
    g.add(la)
    ra = Line(74, 160, 83, 106, strokeColor=INDIGO, strokeWidth=limb)
    ra.strokeLineCap = 1
    g.add(ra)
    g.add(Ellipse(17, 100, 3.5, 6, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    g.add(Ellipse(83, 100, 3.5, 6, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    ll = Line(42, 96, 40, 18, strokeColor=INDIGO, strokeWidth=limb + 1.5 / s)
    ll.strokeLineCap = 1
    g.add(ll)
    rl = Line(58, 96, 60, 18, strokeColor=INDIGO, strokeWidth=limb + 1.5 / s)
    rl.strokeLineCap = 1
    g.add(rl)
    g.add(Ellipse(38, 12, 6, 3.5, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    g.add(Ellipse(62, 12, 6, 3.5, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    if back:
        spine = Line(50, 162, 50, 98, strokeColor=MUTED, strokeWidth=1.0 / s)
        spine.strokeDashArray = [3, 3]
        g.add(spine)
    d.add(g)
    return d


# ---------------------------------------------------------------------------
# Styles
# ---------------------------------------------------------------------------
S_COVER_TITLE = ParagraphStyle("CoverTitle", fontName=SERIF_B, fontSize=33, leading=38,
                               textColor=HexColor("#F5EED3"), alignment=TA_CENTER, spaceAfter=4)
S_COVER_SEASON = ParagraphStyle("CoverSeason", fontName=SANS_B, fontSize=13, leading=16,
                                textColor=GOLD_SOFT, alignment=TA_CENTER, spaceAfter=6)
S_COVER_SUB = ParagraphStyle("CoverSub", fontName=SERIF, fontSize=12.5, leading=18,
                             textColor=HexColor("#CFC8EC"), alignment=TA_CENTER, spaceAfter=8)
S_COVER_BRAND = ParagraphStyle("CoverBrand", fontName=SERIF_B, fontSize=13, leading=16,
                               textColor=GOLD_SOFT, alignment=TA_CENTER)
S_TOC_HEAD = ParagraphStyle("TOCHead", fontName=SERIF_B, fontSize=20, leading=26,
                            textColor=INDIGO, spaceAfter=4)
S_WEEK_EYE = ParagraphStyle("WeekEye", fontName=SANS_B, fontSize=10, leading=13,
                            textColor=GOLD, alignment=TA_CENTER, spaceAfter=6)
S_WEEK_TITLE = ParagraphStyle("WeekTitle", fontName=SERIF_B, fontSize=24, leading=29,
                              textColor=INDIGO, alignment=TA_CENTER, spaceAfter=8)
S_WEEK_INTRO = ParagraphStyle("WeekIntro", fontName=SERIF, fontSize=12, leading=17,
                              textColor=MUTED, alignment=TA_CENTER, spaceAfter=10)
S_H1 = ParagraphStyle("H1", fontName=SERIF_B, fontSize=15.5, leading=20,
                      textColor=INDIGO, spaceBefore=28, spaceAfter=12)
S_H1_FLAT = ParagraphStyle("H1Flat", parent=S_H1, spaceBefore=6)
S_H2 = ParagraphStyle("H2", fontName=SERIF_B, fontSize=13, leading=17,
                      textColor=VIOLET, spaceBefore=20, spaceAfter=8)
S_H3 = ParagraphStyle("H3", fontName=SANS_B, fontSize=11.5, leading=15,
                      textColor=INDIGO, spaceBefore=16, spaceAfter=6)
S_BODY = ParagraphStyle("Body", fontName=SANS, fontSize=11.5, leading=19,
                        textColor=INK, spaceAfter=10)
S_BODY_LIST = ParagraphStyle("BodyList", parent=S_BODY, spaceAfter=5, leftIndent=16,
                             bulletIndent=6)
S_SMALL = ParagraphStyle("Small", fontName=SANS, fontSize=9.5, leading=13.5,
                         textColor=MUTED, spaceAfter=5)
S_CENTER = ParagraphStyle("Center", parent=S_BODY, alignment=TA_CENTER)
S_QUOTE = ParagraphStyle("Quote", parent=S_BODY, fontName=SERIF, fontSize=12,
                         leading=18, textColor=VIOLET, leftIndent=14, rightIndent=14,
                         spaceBefore=6, spaceAfter=10)
S_TOC0 = ParagraphStyle("TOC0", fontName=SERIF_B, fontSize=12.5, leading=19,
                        textColor=INDIGO, leftIndent=6)
S_TOC1 = ParagraphStyle("TOC1", fontName=SANS, fontSize=11, leading=17,
                        textColor=INK, leftIndent=20)
S_CHECKIN_TITLE = ParagraphStyle("CheckinTitle", fontName=SERIF_B, fontSize=16, leading=20,
                                 textColor=INDIGO, spaceAfter=2)
S_CHECKIN_SUB = ParagraphStyle("CheckinSub", fontName=SANS, fontSize=9.5, leading=13,
                               textColor=MUTED, spaceAfter=10)
S_FIELD_LABEL = ParagraphStyle("FieldLabel", fontName=SANS_B, fontSize=10.5, leading=14,
                               textColor=INDIGO)
S_FIELD_LABEL_N = ParagraphStyle("FieldLabelN", fontName=SANS, fontSize=10.5, leading=14,
                                 textColor=INK)
S_PROMPT = ParagraphStyle("Prompt", fontName=SANS_B, fontSize=11.5, leading=16,
                          textColor=INK, spaceBefore=10, spaceAfter=2)


def p(text, style=S_BODY):
    return Paragraph(text, style)


def moon_rule(width=1.6 * inch):
    return HRFlowable(width=width, thickness=1.4, color=GOLD, spaceAfter=12,
                      spaceBefore=6, hAlign="CENTER")


def write_lines(n, gap_before=8, gap_after=8, color=LAV_LINE):
    """n ruled writing lines."""
    out = []
    for _ in range(n):
        out.append(HRFlowable(width="100%", thickness=0.7, color=color,
                              spaceBefore=gap_before, spaceAfter=gap_after, hAlign="LEFT"))
    return out


def field_row(label, value_width=2.6 * inch):
    """A labelled blank line, e.g. Date: ______."""
    t = Table([[Paragraph(label, S_FIELD_LABEL),
                Paragraph("", S_FIELD_LABEL_N)]],
              colWidths=[1.35 * inch, value_width])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("LINEBELOW", (1, 0), (1, 0), 0.7, LAV_LINE),
    ]))
    return t


# ---------------------------------------------------------------------------
# Document template: cream interior, deep-indigo cover page, footer on every
# page, clickable TOC + PDF outline via afterFlowable.
# ---------------------------------------------------------------------------
class JournalDoc(BaseDocTemplate):
    def __init__(self, filename, title):
        super().__init__(
            filename, pagesize=LETTER,
            leftMargin=0.9 * inch, rightMargin=0.9 * inch,
            topMargin=0.8 * inch, bottomMargin=0.9 * inch,
            title=title, author="LunaAura",
            showBoundary=0,
        )
        frame = Frame(self.leftMargin, self.bottomMargin,
                      self.width, self.height, id="main")
        self.addPageTemplates([PageTemplate(id="main", frames=[frame], onPage=self.decorate)])
        self._key_counter = 0
        self._last_outline_level = -1

    def build(self, flowables, **kw):
        self._key_counter = 0
        self._last_outline_level = -1
        return super().build(flowables, **kw)

    def decorate(self, canv, doc):
        canv.saveState()
        if doc.page == 1:
            canv.setFillColor(INDIGO_DEEP)
            canv.rect(0, 0, LETTER[0], LETTER[1], stroke=0, fill=1)
            canv.setFont(SANS, 7.5)
            canv.setFillColor(GOLD_SOFT)
            canv.drawCentredString(LETTER[0] / 2, 0.55 * inch, FOOTER)
        else:
            canv.setFillColor(CREAM)
            canv.rect(0, 0, LETTER[0], LETTER[1], stroke=0, fill=1)
            canv.setFont(SANS, 7.5)
            canv.setFillColor(MUTED)
            canv.drawCentredString(LETTER[0] / 2, 0.55 * inch, FOOTER)
            canv.drawCentredString(LETTER[0] / 2, 0.38 * inch, str(doc.page))
        canv.restoreState()

    def afterFlowable(self, flowable):
        if not isinstance(flowable, Paragraph):
            return
        style = flowable.style.name
        level = {"WeekTitle": 0, "H1": 0, "H1Flat": 0, "H2": 1, "H3": 2}.get(style)
        if level is None:
            return
        text = flowable.getPlainText()
        self._key_counter += 1
        key = "sec-%d" % self._key_counter
        self.canv.bookmarkPage(key)
        last = getattr(self, "_last_outline_level", -1)
        olevel = min(level, last + 1)
        self._last_outline_level = olevel
        self.canv.addOutlineEntry(text, key, level=olevel, closed=False)
        if level <= 1:
            self.notify("TOCEntry", (level, text, self.page, key))

# ---------------------------------------------------------------------------
# Story
# ---------------------------------------------------------------------------
COVER_JPG = os.path.join(IMG, "media-generation-body-first-journal-capricorn-c-0-27a4f1ba-600e-48db-bde8-5c5a7c7b3247.jpg")
SOLSTICE_JPG = os.path.join(IMG, "media-generation-body-first-journal-solstice-il-0-ed1fd69b-d34f-43c7-bc48-ac48ab03fee0.jpg")
COVER_CLEAN = os.path.join(IMG, "body-first-journal-capricorn-cover.jpg")
COVER_SQUARE = os.path.join(IMG, "body-first-journal-capricorn-cover-1600.jpg")


def cover_story():
    img = RLImage(COVER_CLEAN, width=4.25 * inch, height=6.375 * inch)
    img.hAlign = "CENTER"
    return [
        Spacer(1, 0.1 * inch),
        Paragraph("Body-First Journal", S_COVER_TITLE),
        Paragraph("C A P R I C O R N &nbsp; S E A S O N", S_COVER_SEASON),
        Paragraph("A 4-week journal and winter solstice ritual<br/>for steady, grounded days",
                  S_COVER_SUB),
        img,
        Spacer(1, 0.12 * inch),
        Paragraph("LunaAura", S_COVER_BRAND),
    ]


def toc_story():
    toc = TableOfContents()
    toc.levelStyles = [S_TOC0, S_TOC1]
    return [
        Paragraph("Contents", S_TOC_HEAD),
        moon_rule(),
        Paragraph("Tap a line to jump to that page.", S_SMALL),
        Spacer(1, 0.1 * inch),
        toc,
    ]


def before_you_begin():
    return [
        Paragraph("Before You Begin", S_H1_FLAT),
        moon_rule(),
        p("This journal is a tool for self-reflection and gentle self-care. It does not "
          "diagnose or treat any condition and is not medical advice. If you are in pain, "
          "distressed, or worried about your health, please contact a doctor or licensed "
          "professional. If you are in crisis, contact your local emergency number. The "
          "links between signs and body parts in this book come from traditional astrology. "
          "They are a way to spark curiosity, not medical facts. Your body\u2019s own "
          "signals always come first."),
    ]


def welcome():
    return [
        Paragraph("Welcome to Capricorn Season", S_H1),
        moon_rule(),
        p("Capricorn season begins at the winter solstice, around <b>December 21</b>, and "
          "runs until about <b>January 19</b>. (Exact dates and times shift slightly each "
          "year, so check an ephemeris or astronomy calendar for this year\u2019s moment.) "
          "In traditional astrology, Capricorn is an <b>earth sign</b> ruled by "
          "<b>Saturn</b>, the planet linked with structure, patience, boundaries, and "
          "responsibility. This season arrives when the days are at their shortest and then "
          "slowly begin to lengthen. For many people it is a natural time to slow down, "
          "take stock, and build something steady."),
        p("<b>Traditional themes:</b> structure, endurance, discipline, commitment, rest, "
          "quiet strength, long-term goals."),
        p("<b>Traditional body links:</b> knees, bones, joints, skin, and teeth. In this "
          "journal we use them as gentle prompts for noticing where you carry weight, "
          "support, and tension."),
        Paragraph("The Body-First Idea", S_H2),
        p("Most journals begin with the mind. This one begins with the body. Each day you "
          "will take a short moment to notice how you feel physically, then reflect. Many "
          "people find this makes their goals and intentions feel more realistic and kinder."),
    ]


def how_to_use():
    steps = [
        "<b>Take five minutes a day.</b> Morning or evening, whichever you will actually do.",
        "<b>Start with a breath.</b> Three slow breaths before you write.",
        "<b>Do a quick body scan.</b> Notice your jaw, shoulders, chest, stomach, hips, "
        "knees, and feet. Is anything tight, warm, heavy, light, or numb?",
        "<b>Answer the day\u2019s prompt.</b> One or two sentences is enough.",
        "<b>Skip freely.</b> Missing a day is fine. Pick up where you are.",
    ]
    story = [
        Paragraph("How to Use This Journal", S_H1),
        moon_rule(),
    ]
    for i, s in enumerate(steps, 1):
        story.append(Paragraph("%d. &nbsp;%s" % (i, s), S_BODY_LIST))
    story.append(p("<b>Optional:</b> Note the moon phase and the weather each day. Over time "
                   "you may spot patterns."))
    return story


def ritual_spread():
    img = RLImage(SOLSTICE_JPG, width=6.7 * inch, height=4.47 * inch)
    img.hAlign = "CENTER"
    page1 = [
        Paragraph("The Winter Solstice Ritual", S_H1_FLAT),
        moon_rule(),
        img,
        Spacer(1, 0.12 * inch),
        p("<i>Best done on the solstice evening, around December 21, or any quiet night "
          "that week. Takes 15 to 20 minutes.</i>"),
        p("The solstice is the longest night of the year. Many traditions around the world "
          "have marked it as a turning point, a moment when the light begins to return. "
          "This ritual is a simple way to honor that turn."),
        Paragraph("You will need", S_H3),
        Paragraph("A quiet, comfortable spot", S_BODY_LIST, bulletText="\u2022"),
        Paragraph("This journal and a pen", S_BODY_LIST, bulletText="\u2022"),
        Paragraph("Optional: a candle (use safely, and never leave it unattended), a warm "
                  "drink, a blanket", S_BODY_LIST, bulletText="\u2022"),
    ]
    steps = [
        ("Step 1: Settle (2 minutes)",
         "Sit or lie down. Put one hand on your chest and one on your belly. Breathe in "
         "through your nose for four counts, out for six. Repeat five times.", 0),
        ("Step 2: Honor the dark (3 minutes)",
         "Dim the lights. Notice how it feels to sit in low light. Where does your body "
         "relax? Where does it hold on? Write down one word for what the past year asked "
         "of you.", 2),
        ("Step 3: Release (4 minutes)",
         "Write a short list of what you are ready to put down: a habit, a worry, an "
         "expectation, a story you tell yourself. As you write each item, exhale slowly "
         "and let your shoulders drop. You do not need to throw anything away. Simply "
         "name it.", 3),
        ("Step 4: Light (3 minutes)",
         "If you are using a candle, light it now. If not, picture a small light in the "
         "center of your chest. Say or write: <i>\u201cThe light is returning.\u201d</i> "
         "Notice any warmth or ease in your body.", 0),
        ("Step 5: Set one foundation (3 minutes)",
         "Capricorn is about building steadily. Choose <b>one</b> small foundation to lay "
         "this season: a daily walk, a bedtime, a weekly call, ten minutes of saving or "
         "planning. Write it down in a single sentence.", 2),
        ("Step 6: Ground and close (2 minutes)",
         "Press your feet into the floor. Name five things you can see. Take three slow "
         "breaths. If you used a candle, blow it out safely. Write one sentence: "
         "<i>\u201cTonight I notice\u2026\u201d</i>", 2),
    ]
    page2 = [Paragraph("The Ritual, Step by Step", S_H2)]
    for title, text, nlines in steps:
        page2.append(Paragraph(title, S_H3))
        page2.append(p(text))
        page2.extend(write_lines(nlines, gap_before=6, gap_after=6))
    return page1 + [PageBreak()] + page2


def checkin_explainer():
    return [
        Paragraph("Daily Body Check-In", S_H1),
        moon_rule(),
        p("Copy this block into your notes each day, or use the printable page at the back."),
        Paragraph("<b>Date:</b>", S_BODY_LIST, bulletText="\u2022"),
        Paragraph("<b>Energy (1 to 5):</b>", S_BODY_LIST, bulletText="\u2022"),
        Paragraph("<b>Mood (1 to 5):</b>", S_BODY_LIST, bulletText="\u2022"),
        Paragraph("<b>Where I feel tension or ease:</b>", S_BODY_LIST, bulletText="\u2022"),
        Paragraph("<b>One word for how my body feels:</b>", S_BODY_LIST, bulletText="\u2022"),
        p("At the back of this journal you will find 28 copies of the Daily Check-In page "
          "\u2014 one for each day of the season \u2014 with a body outline for marking "
          "where you feel tension or ease."),
    ]


WEEKS = [
    dict(num=1, title="Week 1: Foundations and Rest", phase=0,
         theme="slowing down and resting at the turning of the year.",
         body="Feet, legs, and the base of the spine, the places that hold you up.",
         ritual="Stand barefoot or in socks. Feel the floor. Shift your weight slowly side "
                "to side. Notice how supported you feel.",
         prompts=[
             "What does my body need most right now?",
             "Where do I feel supported in my life? Where do I not?",
             "What would real rest look like today?",
             "What am I carrying that I did not choose?",
             "What is one thing I can do slowly this week?",
             "How does my body respond to the long nights?",
             "What do I want to build this season? Describe it in a few words.",
         ],
         reflection="What did I learn about my need for rest?"),
    dict(num=2, title="Week 2: Structure and Boundaries", phase=2,
         theme="creating routines and limits that protect your energy.",
         body="Shoulders, spine, and jaw, where many people hold responsibility and tension.",
         ritual="Roll your shoulders back and down five times. Unclench your jaw and let "
                "your tongue rest. Then write one boundary you would like to set.",
         prompts=[
             "Where in my body do I feel the weight of my responsibilities?",
             "What routine helps me feel steady?",
             "Where do I say yes when my body says no?",
             "What is one boundary I can practice this week?",
             "What does \u201cenough\u201d feel like in my body?",
             "Who or what supports my structure?",
             "What small habit is already working?",
         ],
         reflection="What boundary or routine helped most?"),
    dict(num=3, title="Week 3: Endurance and Commitment", phase=4,
         theme="staying with your goals when the early excitement fades.",
         body="Knees, hips, and legs, the joints that help you keep moving.",
         ritual="Take a slow walk, indoors or out. Notice each step, the bending of your "
                "knees, and the rhythm of your breath.",
         prompts=[
             "What do I want to keep going, even on tired days?",
             "How does my body signal that I am pushing too hard?",
             "What does steady progress look like to me?",
             "Where am I being too strict with myself?",
             "What would make this goal gentler and more sustainable?",
             "What am I proud of so far this season?",
             "Who can I ask for support?",
         ],
         reflection="What helps me keep going without burning out?"),
    dict(num=4, title="Week 4: Release and Integrate", phase=6,
         theme="wrapping up the season and keeping what matters.",
         body="Whole body. Skin, bones, and breath, the container that holds everything "
              "together.",
         ritual="Sit comfortably. Breathe slowly and scan from head to toe. Thank each area "
              "for what it carries, then take a long exhale.",
         prompts=[
             "What am I ready to let go of before the next season?",
             "What did my body teach me this month?",
             "Which routines do I want to keep?",
             "What did I build, even in a small way?",
             "Where do I feel lighter than I did at the solstice?",
             "What do I want to carry into Aquarius season?",
             "What would I like to say to myself at the start of this season?",
         ],
         reflection="Look back through your check-ins. Write three \u201cI notice\u201d "
                    "sentences about your body and your season."),
]


def week_story(w):
    story = [
        PageBreak(),
        moon_drawing(w["phase"], 60),
        Spacer(1, 0.18 * inch),
        Paragraph("WEEK %d" % w["num"], S_WEEK_EYE),
        Paragraph(w["title"], S_WEEK_TITLE),
        moon_rule(),
        Paragraph("<i>Theme: %s</i>" % w["theme"], S_WEEK_INTRO),
        p("<b>Body focus:</b> %s" % w["body"]),
        p("<b>Weekly ritual (5 minutes):</b> %s" % w["ritual"]),
        Paragraph("Daily prompts", S_H3),
    ]
    for i, prompt in enumerate(w["prompts"], 1):
        story.append(Paragraph("%d. &nbsp;%s" % (i, prompt), S_PROMPT))
        story.extend(write_lines(2, gap_before=5, gap_after=5))
    story.append(Paragraph("Week %d reflection" % w["num"], S_H3))
    story.append(p(w["reflection"]))
    story.extend(write_lines(3, gap_before=5, gap_after=5))
    return story


def season_review():
    questions = [
        "Which body areas showed up most often?",
        "What was happening on days my energy and mood were highest?",
        "What helped me rest?",
        "What foundation did I lay?",
        "What will I do differently next season?",
    ]
    story = [
        Paragraph("Season Review", S_H1),
        moon_rule(),
        p("After the final week, reread your entries."),
    ]
    for i, q in enumerate(questions, 1):
        story.append(Paragraph("%d. &nbsp;%s" % (i, q), S_PROMPT))
        story.extend(write_lines(3, gap_before=5, gap_after=5))
    story.append(p("<b>Keep your conclusions loose.</b> Write \u201cI notice,\u201d not "
                   "\u201cThis means.\u201d"))
    return story


def gentle_practices():
    items = [
        ("<b>Slow breathing:</b> in for 4, out for 6."),
        ("<b>Warmth:</b> a warm drink, a bath, a heating pad on a tired area."),
        ("<b>Gentle stretching:</b> hips, hamstrings, and shoulders."),
        ("<b>Short walks:</b> especially in daylight."),
        ("<b>Early nights:</b> the darker days invite rest."),
        ("<b>Tidy one small space:</b> structure can feel calming."),
    ]
    story = [
        Paragraph("Gentle Practices for the Season", S_H1),
        moon_rule(),
        p("Pick what feels good and skip what does not."),
    ]
    for it in items:
        story.append(Paragraph(it, S_BODY_LIST, bulletText="\u2022"))
    story.append(p("These are everyday self-care ideas, not treatments."))
    return story


def checkin_page(day):
    outline = body_outline(120, 240)
    left = [
        field_row("Date:"),
        field_row("Moon phase:"),
        field_row("Weather:"),
        Paragraph("Energy (1 to 5): &nbsp; 1 &nbsp; 2 &nbsp; 3 &nbsp; 4 &nbsp; 5 &nbsp; "
                  "<i>(circle one)</i>", S_FIELD_LABEL_N),
        Spacer(1, 0.08 * inch),
        Paragraph("Mood (1 to 5): &nbsp; 1 &nbsp; 2 &nbsp; 3 &nbsp; 4 &nbsp; 5 &nbsp; "
                  "<i>(circle one)</i>", S_FIELD_LABEL_N),
        Spacer(1, 0.12 * inch),
        Paragraph("Where I feel tension or ease:", S_FIELD_LABEL),
    ]
    left.extend(write_lines(2, gap_before=6, gap_after=6))
    left.append(Paragraph("One word for how my body feels:", S_FIELD_LABEL))
    left.extend(write_lines(1, gap_before=6, gap_after=6))
    right = [outline,
             Paragraph("Mark where you feel<br/>tension or ease.", S_CHECKIN_SUB)]
    top = Table([[left, right]], colWidths=[4.35 * inch, 2.35 * inch])
    top.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
    ]))
    story = [
        Paragraph("Daily Check-In \u2014 Day %d" % day, S_CHECKIN_TITLE),
        Paragraph("Capricorn Season \u00b7 Body-First Journal", S_CHECKIN_SUB),
        moon_rule(width=6.7 * inch),
        top,
        Spacer(1, 0.1 * inch),
        Paragraph("Today\u2019s prompt and my answer:", S_FIELD_LABEL),
    ]
    story.extend(write_lines(4, gap_before=6, gap_after=6))
    story.append(Paragraph("One thing I did for my foundation today:", S_FIELD_LABEL))
    story.extend(write_lines(2, gap_before=6, gap_after=6))
    return story


def closing_page():
    return [
        Paragraph("About LunaAura", S_H1_FLAT),
        moon_rule(),
        p("Thank you for journaling with LunaAura. This journal was made for slow winter "
          "nights, steady foundations, and listening to what your body already knows."),
        p("Find more guides and rituals at lunaaura.online."),
        Spacer(1, 0.2 * inch),
        Paragraph("Created by LunaAura. For self-reflection and general wellness only. "
                  "Not medical advice.", S_CENTER),
    ]


def build_story():
    story = []
    story.extend(cover_story())
    story.append(PageBreak())
    story.extend(toc_story())
    story.append(PageBreak())
    story.extend(before_you_begin())
    story.extend(welcome())
    story.extend(how_to_use())
    story.append(PageBreak())
    story.extend(ritual_spread())
    story.append(PageBreak())
    story.extend(checkin_explainer())
    for w in WEEKS:
        story.extend(week_story(w))
    story.append(PageBreak())
    story.extend(season_review())
    story.extend(gentle_practices())
    story.append(PageBreak())
    story.append(Paragraph("Daily Check-In Pages", S_H1_FLAT))
    story.append(moon_rule())
    story.append(p("One page for each day of the season. Print the pages you need, or print "
                   "them all and work through the season day by day."))
    for day in range(1, 29):
        story.append(PageBreak())
        story.extend(checkin_page(day))
    story.append(PageBreak())
    story.extend(closing_page())
    return story


def prepare_cover_files():
    """Copy the portrait cover art to a clean name and make a square crop
    (upper part, where the moon sits) for the store listing."""
    im = Image.open(COVER_JPG)
    im.save(COVER_CLEAN, "JPEG", quality=92)
    w, h = im.size
    side = min(w, h)
    top = int(h * 0.02)
    crop = im.crop((0, top, side, top + side))
    crop = crop.resize((1600, 1600), Image.LANCZOS)
    crop.save(COVER_SQUARE, "JPEG", quality=92)
    return COVER_CLEAN, COVER_SQUARE


def main():
    cover, square = prepare_cover_files()
    print("cover:", cover)
    print("square cover:", square)
    out_pdf = os.path.join(OUT, "body-first-journal-capricorn-season.pdf")
    doc = JournalDoc(out_pdf, "Body-First Journal: Capricorn Season")
    doc.multiBuild(build_story())
    print("wrote:", out_pdf)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Build The Body Chart Guide — book PDF, printable pack, cover image, EPUB.

Run: ~/workspace/.pdfvenv/bin/python scripts/build-body-chart-guide.py
Outputs:
  public/shop/body-chart-guide.pdf
  public/shop/body-chart-guide-printable-pack.pdf
  public/shop/images/body-chart-guide-cover-1600.jpg
  public/shop/body-chart-guide.epub

Copy is Madison's manuscript text, kept as written (only obvious typos
fixed). Wellness wording only — no medical claims. The "not medical
advice" footer appears on every page.
"""
import os
import textwrap

from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, PageBreak,
    Table, TableStyle, KeepTogether, HRFlowable, NextPageTemplate,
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
# Palette & fonts
# ---------------------------------------------------------------------------
CREAM = HexColor("#FAF5E9")
CREAM_DARK = HexColor("#F3ECD8")
INDIGO = HexColor("#232052")
VIOLET = HexColor("#6D28D9")
VIOLET_SOFT = HexColor("#8B5CF6")
GOLD = HexColor("#C9A227")
GOLD_SOFT = HexColor("#D9BE6A")
INK = HexColor("#2A2438")
MUTED = HexColor("#6B6486")
LAV_LIGHT = HexColor("#EFEAF7")
LAV_LINE = HexColor("#B7A6D9")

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

# Body leading — tuned so the book lands in the 25–35 page range.
BODY_LEADING = 20.5

# ---------------------------------------------------------------------------
# Moon-phase icons (drawn with simple shapes)
# phase: 0 new, 1 crescent, 2 half, 3 gibbous, 4 full,
#        5 waning gibbous, 6 last quarter, 7 waning crescent
# ---------------------------------------------------------------------------
def moon_drawing(phase, size=54, color=None, bg=None):
    """A small moon-phase icon, `size` points square."""
    gold = color if color is not None else GOLD
    cream = bg if bg is not None else CREAM
    d = Drawing(size, size)
    d.hAlign = "CENTER"
    cx = cy = size / 2.0
    r = size * 0.38
    if phase == 0:  # new moon — outline only
        d.add(Circle(cx, cy, r, strokeColor=gold, fillColor=None, strokeWidth=1.6))
    elif phase == 1:  # waxing crescent
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Circle(cx + r * 0.55, cy, r * 0.92, strokeColor=None, fillColor=cream))
    elif phase == 2:  # first quarter — right half lit
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Rect(cx - r - 2, cy - r - 2, r + 2, 2 * r + 4, strokeColor=None, fillColor=cream))
        d.add(Circle(cx, cy, r, strokeColor=gold, fillColor=None, strokeWidth=1.6))
    elif phase == 3:  # waxing gibbous — small dark bite on the right
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Circle(cx + r * 0.95, cy, r * 0.72, strokeColor=None, fillColor=cream))
    elif phase == 4:  # full moon
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
    elif phase == 5:  # waning gibbous — small dark bite on the left
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Circle(cx - r * 0.95, cy, r * 0.72, strokeColor=None, fillColor=cream))
    elif phase == 6:  # last quarter — left half lit
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Rect(cx, cy - r - 2, r + 2, 2 * r + 4, strokeColor=None, fillColor=cream))
        d.add(Circle(cx, cy, r, strokeColor=gold, fillColor=None, strokeWidth=1.6))
    elif phase == 7:  # waning crescent
        d.add(Circle(cx, cy, r, strokeColor=None, fillColor=gold))
        d.add(Circle(cx - r * 0.55, cy, r * 0.92, strokeColor=None, fillColor=cream))
    return d


def moon_strip(current_phase, cell=26):
    """A row of all eight moon phases; the current one in gold, the rest soft."""
    d = Drawing(cell * 8, cell)
    d.hAlign = "CENTER"
    for i in range(8):
        g = Group()
        col = GOLD if i == current_phase else LAV_LINE
        g.add(moon_drawing(i, cell, color=col))
        g.transform = (1, 0, 0, 1, i * cell, 0)
        d.add(g)
    return d


# ---------------------------------------------------------------------------
# Gender-neutral body outline, line art only.
# Drawn in a 100 x 200 unit box, scaled to the requested size.
# back=True adds a faint dashed spine line.
# ---------------------------------------------------------------------------
def body_outline(width, height, back=False):
    s = min(width / 100.0, height / 200.0)
    d = Drawing(width, height)
    g = Group()
    g.transform = (s, 0, 0, s, 0, 0)
    lw = 2.0 / s          # outline stroke, ~2pt on the page
    limb = 4.5 / s        # arm/leg stroke, ~4.5pt on the page
    # Head
    g.add(Ellipse(50, 184, 12, 14, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    # Neck
    g.add(Rect(44, 166, 12, 9, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    # Torso: shoulders -> waist -> hips
    torso = Path(strokeColor=INDIGO, fillColor=None, strokeWidth=lw)
    torso.moveTo(26, 166)
    torso.curveTo(30, 148, 34, 128, 36, 110)
    torso.lineTo(38, 96)
    torso.lineTo(62, 96)
    torso.lineTo(64, 110)
    torso.curveTo(66, 128, 70, 148, 74, 166)
    torso.closePath()
    g.add(torso)
    # Arms (thick lines with round caps) + hands
    la = Line(26, 160, 17, 106, strokeColor=INDIGO, strokeWidth=limb)
    la.strokeLineCap = 1
    g.add(la)
    ra = Line(74, 160, 83, 106, strokeColor=INDIGO, strokeWidth=limb)
    ra.strokeLineCap = 1
    g.add(ra)
    g.add(Ellipse(17, 100, 3.5, 6, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    g.add(Ellipse(83, 100, 3.5, 6, strokeColor=INDIGO, fillColor=None, strokeWidth=lw))
    # Legs + feet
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
S_COVER_TITLE = ParagraphStyle("CoverTitle", fontName=SERIF_B, fontSize=40, leading=46,
                               textColor=INDIGO, alignment=TA_CENTER, spaceAfter=10)
S_COVER_SUB = ParagraphStyle("CoverSub", fontName=SERIF, fontSize=15, leading=22,
                             textColor=VIOLET, alignment=TA_CENTER, spaceAfter=14)
S_COVER_BRAND = ParagraphStyle("CoverBrand", fontName=SERIF_B, fontSize=17, leading=22,
                               textColor=GOLD, alignment=TA_CENTER)
S_TOC_HEAD = ParagraphStyle("TOCHead", fontName=SERIF_B, fontSize=20, leading=26,
                            textColor=INDIGO, spaceAfter=4)
S_PART_EYE = ParagraphStyle("PartEye", fontName=SANS_B, fontSize=10, leading=13,
                            textColor=GOLD, alignment=TA_CENTER, spaceAfter=6)
S_PART_TITLE = ParagraphStyle("PartTitle", fontName=SERIF_B, fontSize=26, leading=31,
                              textColor=INDIGO, alignment=TA_CENTER, spaceAfter=8)
S_PART_INTRO = ParagraphStyle("PartIntro", fontName=SERIF, fontSize=12, leading=17,
                              textColor=MUTED, alignment=TA_CENTER, spaceAfter=12)
S_H1 = ParagraphStyle("H1", fontName=SERIF_B, fontSize=15.5, leading=20,
                      textColor=INDIGO, spaceBefore=28, spaceAfter=12)
S_H1_FLAT = ParagraphStyle("H1Flat", parent=S_H1, spaceBefore=6)
S_H2 = ParagraphStyle("H2", fontName=SERIF_B, fontSize=13, leading=17,
                      textColor=VIOLET, spaceBefore=20, spaceAfter=8)
S_H3 = ParagraphStyle("H3", fontName=SANS_B, fontSize=11.5, leading=15,
                      textColor=INDIGO, spaceBefore=16, spaceAfter=6)
S_BODY = ParagraphStyle("Body", fontName=SANS, fontSize=12, leading=25,
                        textColor=INK, spaceAfter=11)
S_BODY_TIGHT = ParagraphStyle("BodyTight", parent=S_BODY, spaceAfter=4)
S_BODY_LIST = ParagraphStyle("BodyList", parent=S_BODY, spaceAfter=6)
S_LOG_LINE = ParagraphStyle("LogLine", fontName=SANS, fontSize=11, leading=15,
                            textColor=INK, spaceAfter=3)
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
S_TOC2 = ParagraphStyle("TOC2", fontName=SANS, fontSize=10, leading=15,
                        textColor=MUTED, leftIndent=34)


def p(text, style=S_BODY):
    return Paragraph(text, style)


def lead(text, style=S_BODY):
    """Bold lead-in paragraph, e.g. '<b>Slow breathing.</b> ...'"""
    return Paragraph(text, style)


# ---------------------------------------------------------------------------
# Document template: cream background, footer on every page, cover motif,
# TOC + outline entries via afterFlowable.
# ---------------------------------------------------------------------------
class BookDoc(BaseDocTemplate):
    def __init__(self, filename, title, cover_motif=True):
        self.cover_motif = cover_motif
        super().__init__(
            filename, pagesize=LETTER,
            leftMargin=0.9 * inch, rightMargin=0.9 * inch,
            topMargin=1.0 * inch, bottomMargin=1.0 * inch,
            title=title, author="LunaAura",
            showBoundary=0,
        )
        frame = Frame(self.leftMargin, self.bottomMargin,
                      self.width, self.height, id="main")
        self.addPageTemplates([PageTemplate(id="main", frames=[frame], onPage=self.decorate)])
        self._key_counter = 0
        self._last_outline_level = -1

    def build(self, flowables, **kw):
        # multiBuild runs several passes; keys must be identical on every
        # pass or the TOC never converges.
        self._key_counter = 0
        self._last_outline_level = -1
        return super().build(flowables, **kw)

    # -- page decoration -------------------------------------------------
    def decorate(self, canv, doc):
        canv.saveState()
        canv.setFillColor(CREAM)
        canv.rect(0, 0, LETTER[0], LETTER[1], stroke=0, fill=1)
        if doc.page == 1 and self.cover_motif:
            self._cover_motif(canv)
        canv.setFont(SANS, 7.5)
        canv.setFillColor(MUTED)
        canv.drawCentredString(LETTER[0] / 2, 0.55 * inch, FOOTER)
        if doc.page > 1:
            canv.drawCentredString(LETTER[0] / 2, 0.38 * inch, str(doc.page))
        canv.restoreState()

    def _cover_motif(self, canv):
        # Large gold crescent near the top + a few small stars.
        cx, cy, r = LETTER[0] / 2, LETTER[1] - 1.55 * inch, 52
        canv.setFillColor(GOLD)
        canv.circle(cx, cy, r, stroke=0, fill=1)
        canv.setFillColor(CREAM)
        canv.circle(cx + 26, cy + 12, 47, stroke=0, fill=1)
        canv.setFillColor(GOLD)
        for x, y, rr in ((1.35 * inch, LETTER[1] - 1.1 * inch, 3.5),
                         (LETTER[0] - 1.35 * inch, LETTER[1] - 1.35 * inch, 2.8),
                         (LETTER[0] - 1.7 * inch, LETTER[1] - 0.95 * inch, 2.2),
                         (1.7 * inch, LETTER[1] - 0.85 * inch, 2.2),
                         (LETTER[0] / 2 + 1.9 * inch, LETTER[1] - 2.1 * inch, 2.6)):
            canv.circle(x, y, rr, stroke=0, fill=1)

    # -- TOC + PDF outline ----------------------------------------------
    def afterFlowable(self, flowable):
        if not isinstance(flowable, Paragraph):
            return
        style = flowable.style.name
        level = {"PartTitle": 0, "H1": 0, "H2": 1, "H3": 2}.get(style)
        if level is None:
            return
        text = flowable.getPlainText()
        self._key_counter += 1
        key = "sec-%d" % self._key_counter
        self.canv.bookmarkPage(key)
        # Outline levels may not jump by more than one; clamp the outline
        # level while keeping the true level for the TOC entry. Only levels
        # 0 and 1 go in the TOC (H3 body areas stay in the PDF outline only,
        # so the contents page stays to one page).
        last = getattr(self, "_last_outline_level", -1)
        olevel = min(level, last + 1)
        self._last_outline_level = olevel
        self.canv.addOutlineEntry(text, key, level=olevel, closed=False)
        if level <= 1:
            self.notify("TOCEntry", (level, text, self.page, key))


def moon_rule(width=1.6 * inch):
    return HRFlowable(width=width, thickness=1.4, color=GOLD, spaceAfter=12,
                      spaceBefore=6, hAlign="CENTER")


def part_opener(number, title, phase, intro):
    """New page, moon-phase icon, PART n eyebrow, title, gold rule, intro."""
    return [
        PageBreak(),
        moon_drawing(phase, 88),
        Spacer(1, 0.2 * inch),
        Paragraph("PART %d" % number, S_PART_EYE),
        Paragraph(title, S_PART_TITLE),
        moon_rule(),
        Paragraph(intro, S_PART_INTRO),
        moon_strip(phase),
        Spacer(1, 0.14 * inch),
    ]


def gold_rule_full():
    return HRFlowable(width="100%", thickness=1, color=LAV_LINE, spaceAfter=10,
                      spaceBefore=4, hAlign="CENTER")

# ---------------------------------------------------------------------------
# Shared pieces: color key legend, log page, checklist
# ---------------------------------------------------------------------------
COLOR_KEY = [
    ("Red", "#D64545", "Tension, pressure, intensity"),
    ("Blue", "#4A7FB5", "Cold, sadness, heaviness"),
    ("Yellow", "#E3B505", "Buzzing, nervous energy, excitement"),
    ("Green", "#5FA860", "Ease, calm, openness"),
    ("Purple", "#7B5EA7", "Tingling, subtle or hard-to-name sensations"),
    ("Gray", "#8A8A8A", "Numbness, blankness, disconnection"),
]


def color_key_table():
    rows = [[Paragraph("<b>Color</b>", ParagraphStyle("ckh", parent=S_SMALL, textColor=colors.white)),
             Paragraph("<b>Suggested meaning</b>", ParagraphStyle("ckh2", parent=S_SMALL, textColor=colors.white))]]
    for name, hexcol, meaning in COLOR_KEY:
        name_color = INK if name == "Yellow" else colors.white
        rows.append([
            Paragraph("<b>%s</b>" % name, ParagraphStyle(
                "ckn", parent=S_BODY, fontSize=11, leading=15,
                textColor=name_color)),
            Paragraph(meaning, ParagraphStyle("ckm", parent=S_BODY, fontSize=11, leading=15)),
        ])
    t = Table(rows, colWidths=[1.9 * inch, 4.8 * inch])
    style = [
        ("BACKGROUND", (0, 0), (-1, 0), INDIGO),
        ("BOX", (0, 0), (-1, -1), 0.75, LAV_LINE),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, LAV_LINE),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LAV_LIGHT]),
    ]
    for i, (_name, hexcol, _meaning) in enumerate(COLOR_KEY, start=1):
        style.append(("BACKGROUND", (0, i), (0, i), HexColor(hexcol)))
    t.setStyle(TableStyle(style))
    return t


def log_fields_table():
    """Header fields for the Daily Body Chart Log."""
    def field(label):
        return Paragraph("%s: ________________________________" % label,
                         ParagraphStyle("fld", parent=S_BODY, fontSize=10.5, leading=15))
    rows = [
        [field("Date"), field("Time")],
        [field("Moon phase / cycle day (optional)"), field("Sleep last night (hours)")],
        [field("Energy (1 to 5)"), field("Mood (1 to 5)")],
    ]
    t = Table(rows, colWidths=[3.6 * inch, 3.1 * inch])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 2),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return t


def log_outlines_row():
    """Four small body outlines: front, back, front, back (two check-ins)."""
    def cell(back, label):
        return [body_outline(1.28 * inch, 2.2 * inch, back=back),
                Paragraph(label, ParagraphStyle("olbl", parent=S_SMALL, alignment=TA_CENTER,
                                               fontSize=9, leading=12))]
    t = Table([[cell(False, "Check-in 1 · Front"), cell(True, "Check-in 1 · Back"),
                cell(False, "Check-in 2 · Front"), cell(True, "Check-in 2 · Back")]],
              colWidths=[1.675 * inch] * 4)
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("LEFTPADDING", (0, 0), (-1, -1), 4),
        ("RIGHTPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    return t


def log_table():
    header = [Paragraph("<b>Body area</b>", ParagraphStyle("lh", parent=S_SMALL, textColor=colors.white)),
              Paragraph("<b>Sensation word</b>", ParagraphStyle("lh2", parent=S_SMALL, textColor=colors.white)),
              Paragraph("<b>Feeling word</b>", ParagraphStyle("lh3", parent=S_SMALL, textColor=colors.white)),
              Paragraph("<b>Intensity (1–5)</b>", ParagraphStyle("lh4", parent=S_SMALL, textColor=colors.white))]
    rows = [header] + [[Paragraph("", S_BODY), Paragraph("", S_BODY),
                         Paragraph("", S_BODY), Paragraph("", S_BODY)] for _ in range(6)]
    t = Table(rows, colWidths=[1.9 * inch, 1.9 * inch, 1.7 * inch, 1.2 * inch],
              rowHeights=[0.30 * inch] + [0.35 * inch] * 6)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), INDIGO),
        ("BOX", (0, 0), (-1, -1), 0.75, LAV_LINE),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, LAV_LINE),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LAV_LIGHT]),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
    ]))
    return t


def log_page_story(title="Daily Body Chart Log", intro=None, flat=False):
    story = [Paragraph(title, S_H1_FLAT if flat else S_H1)]
    if intro:
        story.append(Paragraph(intro, S_SMALL))
    story.append(Spacer(1, 0.04 * inch))
    story.append(log_fields_table())
    story.append(Spacer(1, 0.06 * inch))
    story.append(Paragraph("Where did I feel something? <font color=\"#6B6486\">(mark on the outlines below)</font>", S_BODY_TIGHT))
    story.append(log_outlines_row())
    story.append(Spacer(1, 0.04 * inch))
    story.append(log_table())
    story.append(Spacer(1, 0.08 * inch))
    story.append(Paragraph("One “I notice” sentence: ____________________________________________________________", S_LOG_LINE))
    story.append(Paragraph("What was happening just before? What helped (if anything)? ________________________________", S_LOG_LINE))
    story.append(Paragraph("________________________________________________________________________________", S_LOG_LINE))
    story.append(Paragraph("Created by LunaAura.", ParagraphStyle("cr", parent=S_SMALL, alignment=TA_CENTER, spaceBefore=6)))
    return story


CHECKLIST_DAYS = [
    ("Day 1: Baseline.", "Do a full scan and chart. No goals, just notice."),
    ("Day 2: Morning and evening.", "Chart twice and compare."),
    ("Day 3: Add emotions.", "Next to each sensation, add a feeling word."),
    ("Day 4: Notice the good.", "Mark at least three places that feel okay or pleasant."),
    ("Day 5: Before and after.", "Chart before and after something you do daily, such as work, a meal, or a walk."),
    ("Day 6: Add a soothing practice.", "Chart, try one practice from Part 7, then chart again."),
    ("Day 7: Review.", "Lay out all six charts. Write three “I notice” sentences."),
]


def checklist_table():
    rows = []
    for title, text in CHECKLIST_DAYS:
        rows.append([
            Paragraph("", S_BODY),
            Paragraph("<b>%s</b> %s" % (title, text), ParagraphStyle("ck", parent=S_BODY, fontSize=11.5, leading=17)),
        ])
    t = Table(rows, colWidths=[0.45 * inch, 6.25 * inch])
    style = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
        ("LINEBELOW", (0, 0), (-1, -2), 0.5, LAV_LINE),
        ("BACKGROUND", (0, 0), (-1, -1), colors.white),
    ]
    for i in range(len(rows)):
        style.append(("BOX", (0, i), (0, i), 1.1, INDIGO))
        style.append(("BACKGROUND", (0, i), (0, i), LAV_LIGHT))
    t.setStyle(TableStyle(style))
    return t


def template_page_story(date_line=True):
    story = [Paragraph("Your Body Chart Template", S_H1),
             Paragraph("Print this page as often as you like. Mark what you feel, where you feel it — "
                       "colors, symbols, words, or numbers. There are no right or wrong answers.", S_SMALL)]
    if date_line:
        story.append(Paragraph("Date: ____________________", ParagraphStyle("dt", parent=S_BODY, spaceBefore=4)))
    story.append(Spacer(1, 0.1 * inch))
    cells = [[body_outline(2.75 * inch, 5.5 * inch, back=False),
              body_outline(2.75 * inch, 5.5 * inch, back=True)],
             [Paragraph("Front", ParagraphStyle("tb", parent=S_SMALL, alignment=TA_CENTER, fontSize=11)),
              Paragraph("Back", ParagraphStyle("tb2", parent=S_SMALL, alignment=TA_CENTER, fontSize=11))]]
    t = Table(cells, colWidths=[3.35 * inch, 3.35 * inch])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))
    story.append(t)
    return story

def moon_cycle_page_story():
    """Full-page moon-cycle visual. The manuscript invites readers to note
    the moon phase on their charts (Part 5); this page shows the eight
    phases they may see."""
    phases = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous",
              "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"]
    def cell(i):
        return [moon_drawing(i, 92),
                Spacer(1, 0.08 * inch),
                Paragraph(phases[i], ParagraphStyle(
                    "mph", parent=S_SMALL, alignment=TA_CENTER, fontSize=11,
                    textColor=INDIGO))]
    rows = [[cell(0), cell(1), cell(2), cell(3)],
            [cell(4), cell(5), cell(6), cell(7)]]
    t = Table(rows, colWidths=[1.675 * inch] * 4)
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("TOPPADDING", (0, 0), (-1, -1), 14),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 14),
    ]))
    return [
        Paragraph("The Moon Cycle", S_H1),
        Paragraph("Eight phases, one quiet rhythm. If you enjoy cosmic rhythms, you can note "
                  "the moon phase on each chart and see whether you notice anything — a curious "
                  "experiment, not a rule.", S_BODY),
        Spacer(1, 0.2 * inch),
        t,
        Spacer(1, 0.2 * inch),
        Paragraph("The same eight phases open each Part of this guide, one phase at a time.",
                  S_CENTER),
    ]


# ---------------------------------------------------------------------------
# Book story
# ---------------------------------------------------------------------------
def build_book_story():
    story = []

    # -- Cover -----------------------------------------------------------
    story.append(Spacer(1, 2.35 * inch))
    story.append(Paragraph("The Body Chart Guide", S_COVER_TITLE))
    story.append(moon_rule(2.2 * inch))
    story.append(Paragraph("What, Why, How, Where and When to Map<br/>What Your Body Is Telling You", S_COVER_SUB))
    story.append(Spacer(1, 0.35 * inch))
    story.append(Paragraph("LunaAura", S_COVER_BRAND))
    story.append(PageBreak())

    # -- Table of contents ------------------------------------------------
    story.append(Paragraph("Contents", S_TOC_HEAD))
    story.append(HRFlowable(width="100%", thickness=1.4, color=GOLD, spaceAfter=12, spaceBefore=4))
    toc = TableOfContents()
    toc.levelStyles = [S_TOC0, S_TOC1, S_TOC2]
    toc.dotsMinLevel = 0
    story.append(toc)
    story.append(PageBreak())

    # -- A Note Before You Begin ------------------------------------------
    story.append(Paragraph("A Note Before You Begin", S_H1))
    story.append(Paragraph(
        "This book is a self-reflection tool. A body chart helps you notice and record sensations, "
        "feelings, and patterns. It does not diagnose, treat, or replace care from a doctor, therapist, "
        "or other licensed professional. If something in your body worries you, or you are in pain or "
        "distress, please contact a healthcare professional. If you are in crisis, contact your local "
        "emergency number.", S_BODY))
    story.append(Spacer(1, 0.1 * inch))
    story.append(HRFlowable(width="100%", thickness=1, color=LAV_LINE, spaceAfter=10, spaceBefore=6))

    # -- Introduction ------------------------------------------------------
    story.append(PageBreak())
    story.append(Paragraph("Introduction: Your Body Has Been Talking All Along", S_H1))
    story.append(Paragraph(
        "Most of us live from the neck up. We think, plan, scroll, and worry, while the body quietly "
        "sends messages we rarely stop to read: a tight jaw before a hard conversation, a fluttery "
        "stomach before good news, heavy shoulders at the end of a long week. A body chart is a simple "
        "way to start listening. It is an outline of the human body on which you mark what you feel and "
        "where you feel it. Over time, those small marks become a map, and the map shows you patterns "
        "you could not see before. This guide walks you through the five questions that make the "
        "practice work: <b>what</b> a body chart is, <b>why</b> it helps, <b>how</b> to use it, "
        "<b>where</b> to look, and <b>when</b> to chart.", S_BODY))

    # -- The Moon Cycle (visual page) -----------------------------------------
    story.append(PageBreak())
    story.extend(moon_cycle_page_story())

    # -- Part 1: WHAT -------------------------------------------------------
    story.extend(part_opener(1, "WHAT Is a Body Chart?", 0,
        "A front-and-back outline of the body that you fill in with colors, symbols, words, or numbers — "
        "a map of what you feel, and where you feel it."))
    story.append(Paragraph(
        "A body chart is a front-and-back outline of the body that you fill in with colors, symbols, "
        "words, or numbers to show sensations and feelings. There are three common styles:", S_BODY))
    story.append(Paragraph(
        "<b>Sensation maps.</b> You mark physical sensations such as tension, warmth, tingling, "
        "heaviness, tightness, lightness, or numbness.", S_BODY))
    story.append(Paragraph(
        "<b>Emotion maps.</b> You mark where you feel emotions such as anxiety, joy, sadness, anger, "
        "or calm.", S_BODY))
    story.append(Paragraph(
        "<b>Combined maps.</b> You track both, which is the style this guide recommends for beginners.", S_BODY))
    story.append(Paragraph("What a body chart is <b>not</b>", S_H2))
    story.append(Paragraph(
        "It is not a medical record or a diagnostic test. It is not a way to “decode” your body with "
        "certainty. Two people can feel the same emotion in completely different places. It is not "
        "about right or wrong answers. Whatever you notice is valid information. The goal is awareness, "
        "not analysis. You are collecting data about yourself, gently and without judgment.", S_BODY))

    # -- Part 2: WHY ---------------------------------------------------------
    story.extend(part_opener(2, "WHY Chart Your Body?", 1,
        "Six quiet reasons to spend five minutes with an outline and a pencil."))
    for num, text in [
        ("1. It builds body awareness.",
         "Noticing sensations is a skill. The more you practice, the earlier you catch stress, fatigue, "
         "or overwhelm, often before your thoughts do."),
        ("2. It gives feelings a place to land.",
         "Emotions can feel huge and shapeless. Putting a color on a chest or a mark on a stomach makes "
         "them concrete and easier to sit with."),
        ("3. It reveals patterns.",
         "After a few weeks, you may see that your shoulders tighten every Sunday evening, or that your "
         "stomach flutters before certain meetings. Patterns turn vague stress into something you can "
         "plan around."),
        ("4. It supports calmer decisions.",
         "Pausing to scan your body creates a small gap between feeling and reacting."),
        ("5. It gives you better words.",
         "If you ever talk with a doctor or therapist, a chart can help you describe what you have been "
         "noticing: where, how strong, how often, and what was happening at the time."),
        ("6. It is simple and cheap.",
         "All you need is a printed outline or a notes page, and five minutes."),
    ]:
        story.append(Paragraph("<b>%s</b> %s" % (num, text), S_BODY))

    # -- Part 3: HOW ----------------------------------------------------------
    story.extend(part_opener(3, "HOW to Use a Body Chart", 2,
        "Five steps, five minutes — settle, scan, mark, name, and note the context."))
    story.append(Paragraph("The Five-Step Body Scan Chart", S_H1))
    story.append(Paragraph(
        "<b>Step 1: Settle (1 minute).</b> Sit or lie down. Take three slow breaths. Let your eyes "
        "soften or close.", S_BODY))
    story.append(Paragraph(
        "<b>Step 2: Scan (2 minutes).</b> Move your attention slowly from the top of your head to your "
        "feet. Do not fix anything. Just notice. Where is there tension, warmth, buzzing, heaviness, "
        "or ease? Where do you feel nothing at all?", S_BODY))
    story.append(Paragraph(
        "<b>Step 3: Mark (2 minutes).</b> On your chart, mark what you noticed. Use your own system, "
        "or the starter key below.", S_BODY))
    story.append(Paragraph(
        "<b>Step 4: Name (1 minute).</b> Next to each mark, write one word for the sensation (tight, "
        "fluttery, heavy, warm) and, if one comes to you, one word for a feeling (nervous, sad, "
        "excited, calm).", S_BODY))
    story.append(Paragraph(
        "<b>Step 5: Note the context (1 minute).</b> Write the date, time, and what was going on: "
        "what you had just done, eaten, read, or talked about, and how much you slept.", S_BODY))
    story.append(PageBreak())
    story.append(Paragraph("A Starter Color Key", S_H2))
    story.append(Paragraph("You can use colored pencils, markers, or just symbols.", S_BODY))
    story.append(KeepTogether([
        color_key_table(),
        Spacer(1, 0.08 * inch),
        Paragraph("This key is only a suggestion. Your own system is the right one.", S_QUOTE),
    ]))
    story.append(Paragraph("Rate the Intensity", S_H2))
    story.append(Paragraph(
        "Add a number from 1 (barely there) to 5 (very strong) beside each mark. Numbers make it easier "
        "to compare charts across weeks.", S_BODY))
    story.append(Paragraph("Tips for Success", S_H2))
    story.append(Paragraph(
        "<b>Keep it quick.</b> Five minutes beats a perfect chart you never finish.", S_BODY))
    story.append(Paragraph(
        "<b>Be curious, not critical.</b> “Interesting, my jaw is tight” works better than “Why am I "
        "always tense?”", S_BODY))
    story.append(Paragraph(
        "<b>Include the good.</b> Mark places that feel warm, calm, or strong too, not only discomfort.", S_BODY))
    story.append(Paragraph(
        "<b>Do not force an interpretation.</b> A mark does not need a meaning yet. Patterns appear on "
        "their own with time.", S_BODY))

    # -- Part 4: WHERE ---------------------------------------------------------
    story.extend(part_opener(4, "WHERE in the Body to Look", 3,
        "Common places people notice sensations — starting points for curiosity, not rules or diagnoses."))
    story.append(Paragraph(
        "These are common places people notice sensations and what people often report there. They are "
        "starting points for curiosity, not rules or diagnoses. Your body may tell a different story, "
        "and that is fine.", S_BODY))
    where = [
        ("Head, Face, and Jaw",
         "People often report pressure, tightness, clenching, or a “busy” feeling here during stress, "
         "concentration, or overthinking. Notice the forehead, eyes, temples, and jaw."),
        ("Throat and Neck",
         "Many people feel tightness, a lump, or dryness when they are holding back words, feeling "
         "emotional, or nervous about speaking up."),
        ("Shoulders and Upper Back",
         "A common place to carry stress and responsibility. Raised, rounded, or tight shoulders often "
         "show up after long days or when you feel overloaded."),
        ("Chest and Heart Area",
         "People describe warmth, tightness, fluttering, heaviness, or spaciousness here. It is a "
         "frequent place to notice strong emotions, both pleasant and difficult. If you ever have "
         "chest pain or pressure that worries you, seek medical care right away rather than charting it."),
        ("Stomach and Gut",
         "Often linked in everyday language to nerves, excitement, and “gut feelings.” Many people "
         "notice fluttering, knots, or hollowness here when anticipating something."),
        ("Hips and Lower Back",
         "People often notice tightness or heaviness here after long sitting, physical strain, or "
         "feeling stuck, unsupported, or tired."),
        ("Arms and Hands",
         "Tingling, restlessness, or clenched fists can show up with nervous energy, frustration, or "
         "a wish to act or hold on."),
        ("Legs and Feet",
         "Heaviness, restlessness, or a wish to move or run may appear with anxiety or fatigue. "
         "Grounded, steady feet are one way people describe feeling calm and secure."),
        ("The Spaces Between",
         "Notice the places you feel <b>nothing</b>. Numbness or blankness is information too. Some "
         "people notice they disconnect from a part of the body during stressful periods."),
    ]
    for title, text in where:
        story.append(Paragraph(title, S_H3))
        story.append(Paragraph(text, S_BODY))

    # -- Part 5: WHEN -----------------------------------------------------------
    story.extend(part_opener(5, "WHEN to Chart", 4,
        "Consistency matters more than length — pick one or two moments that fit your life."))
    story.append(Paragraph(
        "Consistency matters more than length. Pick one or two moments that fit your life.", S_BODY))
    story.append(Paragraph(
        "<b>Daily check-ins.</b> Morning or evening works well. A morning chart shows how you start "
        "the day. An evening chart shows what the day left in your body.", S_BODY))
    story.append(Paragraph(
        "<b>Before and after events.</b> Chart before a stressful meeting, a difficult conversation, "
        "or an exam, and again afterward. Comparing the two is often eye-opening.", S_BODY))
    story.append(Paragraph(
        "<b>When a strong feeling arrives.</b> If you feel suddenly anxious, angry, or overwhelmed, a "
        "quick chart can help you slow down and get your bearings.", S_BODY))
    story.append(Paragraph(
        "<b>On a weekly rhythm.</b> A once-a-week review of your charts is where patterns tend to show "
        "up most clearly.", S_BODY))
    story.append(Paragraph(
        "<b>Around natural cycles.</b> Many people like to track alongside a rhythm that matters to "
        "them, such as their menstrual cycle, the moon phases, the seasons, or the days of the week. "
        "If you enjoy cosmic rhythms, you can note the moon phase on each chart and see whether you "
        "notice anything. Treat it as a curious experiment rather than a rule.", S_BODY))
    story.append(Paragraph(
        "<b>When not to chart.</b> If scanning your body feels frightening, overwhelming, or brings up "
        "painful memories, stop. You do not have to push through. Consider doing this practice with "
        "the support of a therapist, especially one trained in body-based approaches.", S_BODY))

    # -- Part 6: Reading Your Charts ----------------------------------------------
    story.extend(part_opener(6, "Reading Your Charts Over Time", 5,
        "After two weeks of charts, ten minutes with them side by side."))
    story.append(Paragraph(
        "After two weeks of charts, set aside ten minutes and lay them side by side.", S_BODY))
    story.append(Paragraph("Ask yourself:", S_H2))
    for i, q in enumerate([
        "Which areas show up again and again?",
        "What was happening in my life on the days a certain area lit up?",
        "Are there times of day or days of the week that look different?",
        "What helped? Look at the charts where tension eased and note what came before.",
        "What surprised me?",
    ], 1):
        story.append(Paragraph("<b>%d.</b>&nbsp;&nbsp;%s" % (i, q), S_BODY_TIGHT))
    story.append(Paragraph(
        "<b>Keep your conclusions loose.</b> Write “I notice” rather than “This means.” For example: "
        "“I notice my shoulders tighten on days I skip lunch,” not “My shoulders hold my anxiety.”", S_BODY))
    story.append(Paragraph(
        "<b>Share it if you want.</b> Bringing charts to a doctor or therapist can help them "
        "understand your experience.", S_BODY))

    # -- Part 7: Soothing Practices -------------------------------------------------
    story.extend(part_opener(7, "Soothing Practices to Pair With Your Chart", 6,
        "After charting, try a small, gentle practice — choose what feels good, skip what does not."))
    story.append(Paragraph(
        "After charting, you can try a small, gentle practice. Choose what feels good and skip what "
        "does not.", S_BODY))
    for title, text in [
        ("Slow breathing.", "Inhale for four counts, exhale for six. Repeat five times."),
        ("Gentle stretching.", "Roll your shoulders, tilt your neck, open your chest."),
        ("Warmth.", "A warm cup of tea, a heating pad, or a warm shower."),
        ("Hand on the spot.", "Rest a hand on the area you noticed and breathe with kind attention."),
        ("Movement.", "A short walk, shaking out your hands and arms, or dancing to one song."),
        ("Grounding.", "Press your feet into the floor and name five things you can see."),
        ("Rest.", "Sometimes the body is simply asking for sleep or a break."),
    ]:
        story.append(Paragraph("<b>%s</b> %s" % (title, text), S_BODY_LIST))
    story.append(Paragraph(
        "These are everyday self-care ideas, not treatments.", S_SMALL))

    # -- Part 8: 7-Day Starter Plan ---------------------------------------------------
    story.extend(part_opener(8, "Your 7-Day Body Chart Starter Plan", 7,
        "One small step a day — check each one off as you go."))
    story.append(checklist_table())
    story.append(Spacer(1, 0.12 * inch))
    story.append(Paragraph(
        "Print this page and tick each day off as you finish it. If you miss a day, just pick up the "
        "next one — the plan is a companion, not a test.", S_SMALL))

    # -- FAQ --------------------------------------------------------------------------
    story.append(PageBreak())
    story.append(Paragraph("Frequently Asked Questions", S_H1))
    for q, a in [
        ("Do I need to be good at drawing?",
         "No. Dots, scribbles, and words are plenty."),
        ("What if I feel nothing?",
         "That is a valid result. Note it, and try again later. Awareness grows with practice."),
        ("Can a body chart tell me what is wrong with me?",
         "No. It cannot diagnose anything. It helps you notice and describe your experience."),
        ("How long should each chart take?",
         "Five to ten minutes is enough."),
        ("What if charting makes me more anxious?",
         "Stop, take a few slow breaths, and look around the room at something neutral. You can try "
         "again another day, or work with a professional."),
        ("Can I do this with a partner or child?",
         "Yes, many people find it helpful. For children, keep it playful and use simple words."),
    ]:
        story.append(Paragraph("<b>%s</b>" % q, S_H3))
        story.append(Paragraph(a, S_BODY))

    # -- Closing Thoughts ------------------------------------------------------------------
    story.append(PageBreak())
    story.append(Paragraph("Closing Thoughts", S_H1))
    story.append(Paragraph(
        "You do not need to fix your body or decode it perfectly. You only need to listen with "
        "kindness. A few minutes of attention, a few colored marks, and a bit of patience can turn a "
        "stream of vague feelings into a map you can actually use. Start with today. Take three "
        "breaths, scan from head to toe, and make your first mark.", S_BODY))

    # -- Printable pages --------------------------------------------------------------------
    story.append(PageBreak())
    story.extend(template_page_story(date_line=True))
    story.append(PageBreak())
    story.extend(log_page_story(
        intro="Print this page, or copy it into your journal — one page holds two check-ins."))
    story.append(PageBreak())

    # -- About LunaAura -----------------------------------------------------------------------
    story.append(Paragraph("About LunaAura", S_H1))
    story.append(Paragraph(
        "LunaAura is a small, quiet corner of the internet for slowing down. It began as a place to "
        "follow the moon, breathe for a minute, and write things down — and it grew into a little shop "
        "of printable rituals and guides for winding down, made to fit into real evenings, not perfect "
        "ones.", S_BODY))
    story.append(Paragraph(
        "This guide is part of that shop: a simple tool for noticing what your body is already telling "
        "you, and for keeping a gentle record of it. Everything here is for self-reflection and "
        "general wellness only — a way to listen with kindness, not a way to diagnose or fix.", S_BODY))
    story.append(Paragraph(
        "You can find the rest of the Ritual Shop, the moon forecast, the journal, and your chart at "
        "<a href=\"https://lunaaura.online\" color=\"#6D28D9\">lunaaura.online</a>.", S_BODY))
    story.append(Spacer(1, 0.15 * inch))
    story.append(moon_drawing(4, 40))
    story.append(Paragraph("Thank you for being here.", ParagraphStyle(
        "thanks", parent=S_CENTER, fontName=SERIF, fontSize=12, textColor=VIOLET)))

    return story

# ---------------------------------------------------------------------------
# Builds
# ---------------------------------------------------------------------------
def build_book():
    path = os.path.join(OUT, "body-chart-guide.pdf")
    doc = BookDoc(path, "The Body Chart Guide — LunaAura")
    doc.multiBuild(build_book_story())
    print("built body-chart-guide.pdf (%d pages)" % doc.page)
    return path, doc.page


def build_pack():
    path = os.path.join(OUT, "body-chart-guide-printable-pack.pdf")
    doc = BookDoc(path, "The Body Chart Guide — Printable Pack", cover_motif=False)
    story = []
    story.append(Paragraph("Body Chart Guide — Printable Pack", S_H1))
    story.append(Paragraph(
        "Print what you need, as often as you need it. This pack holds four body outline templates, "
        "four Daily Body Chart Logs, and the 7-Day Starter Plan checklist — all from "
        "<i>The Body Chart Guide</i>.", S_BODY))
    story.append(Paragraph(
        "Tip: print the template and log pages on plain paper, and keep a pencil and a few colored "
        "pencils nearby. One page, five minutes, no perfect chart required.", S_SMALL))
    story.append(Spacer(1, 0.2 * inch))
    story.append(moon_drawing(4, 46))
    for _ in range(4):
        story.append(PageBreak())
        story.extend(template_page_story(date_line=True))
    for _ in range(4):
        story.append(PageBreak())
        story.extend(log_page_story(flat=True))
    story.append(PageBreak())
    story.append(Paragraph("Your 7-Day Body Chart Starter Plan", S_H1))
    story.append(Paragraph("One small step a day — check each one off as you go.", S_SMALL))
    story.append(checklist_table())
    doc.multiBuild(story)
    print("built body-chart-guide-printable-pack.pdf (%d pages)" % doc.page)
    return path, doc.page


def build_cover_image():
    """1600x1600 square JPG for the store listing, drawn with PIL."""
    from PIL import Image, ImageDraw, ImageFont
    W = H = 1600
    img = Image.new("RGB", (W, H), "#FAF5E9")
    dr = ImageDraw.Draw(img)
    serif_b = ImageFont.truetype(os.path.join(FONT_DIR, "DejaVuSerif-Bold.ttf"), 118)
    serif = ImageFont.truetype(os.path.join(FONT_DIR, "DejaVuSerif.ttf"), 52)
    serif_b_small = ImageFont.truetype(os.path.join(FONT_DIR, "DejaVuSerif-Bold.ttf"), 66)

    # Gold crescent moon near the top.
    dr.ellipse([640, 130, 960, 450], fill="#C9A227")
    dr.ellipse([720, 100, 1030, 410], fill="#FAF5E9")
    # Stars.
    for x, y, r in ((430, 210, 9), (1180, 180, 7), (1240, 330, 6), (380, 360, 6),
                    (1120, 480, 8), (500, 500, 6)):
        dr.ellipse([x - r, y - r, x + r, y + r], fill="#C9A227")

    def centered(y, text, font, fill):
        box = dr.textbbox((0, 0), text, font=font)
        w = box[2] - box[0]
        dr.text(((W - w) / 2 - box[0], y), text, font=font, fill=fill)

    centered(560, "The Body Chart", serif_b, "#232052")
    centered(700, "Guide", serif_b, "#232052")
    dr.line([(560, 860), (1040, 860)], fill="#C9A227", width=5)
    sub = ["What, Why, How, Where and When", "to Map What Your Body", "Is Telling You"]
    y = 910
    for line in sub:
        centered(y, line, serif, "#6D28D9")
        y += 72
    centered(1210, "LunaAura", serif_b_small, "#C9A227")

    path = os.path.join(IMG, "body-chart-guide-cover-1600.jpg")
    img.save(path, "JPEG", quality=92)
    print("built body-chart-guide-cover-1600.jpg (1600x1600)")
    return path


EPUB_CSS = """
body { font-family: sans-serif; color: #2A2438; line-height: 1.6; }
h1, h2, h3 { font-family: serif; color: #232052; }
h1 { font-size: 1.5em; border-bottom: 2px solid #C9A227; padding-bottom: 0.2em; }
h2 { color: #6D28D9; }
a { color: #6D28D9; }
table { border-collapse: collapse; width: 100%; margin: 1em 0; }
th { background: #232052; color: #fff; text-align: left; padding: 0.4em; }
td { border: 1px solid #B7A6D9; padding: 0.4em; }
blockquote { color: #6D28D9; font-family: serif; font-style: italic; }
.small { color: #6B6486; font-size: 0.85em; }
"""


def epub_chapter(title, html):
    from ebooklib import epub
    fname = (title.lower().replace(" ", "-").replace(":", "").replace("?", "")
             .replace("'", "").replace('"', ""))
    ch = epub.EpubHtml(title=title, file_name=fname + ".xhtml",
                       lang="en")
    ch.content = "<h1>%s</h1>\n%s" % (title, html)
    return ch


def build_epub(cover_jpg):
    from ebooklib import epub
    book = epub.EpubBook()
    book.set_identifier("lunaaura-body-chart-guide")
    book.set_title("The Body Chart Guide")
    book.set_language("en")
    book.add_author("LunaAura")
    book.set_cover("cover.jpg", open(cover_jpg, "rb").read())

    style = epub.EpubItem(uid="style", file_name="style.css", media_type="text/css", content=EPUB_CSS)
    book.add_item(style)

    def esc_para(text):
        return "<p>%s</p>" % text

    chapters = []
    chapters.append(epub_chapter("A Note Before You Begin",
        esc_para("This book is a self-reflection tool. A body chart helps you notice and record "
                 "sensations, feelings, and patterns. It does not diagnose, treat, or replace care "
                 "from a doctor, therapist, or other licensed professional. If something in your "
                 "body worries you, or you are in pain or distress, please contact a healthcare "
                 "professional. If you are in crisis, contact your local emergency number.")))
    chapters.append(epub_chapter("Introduction",
        esc_para("Most of us live from the neck up. We think, plan, scroll, and worry, while the "
                 "body quietly sends messages we rarely stop to read: a tight jaw before a hard "
                 "conversation, a fluttery stomach before good news, heavy shoulders at the end of a "
                 "long week. A body chart is a simple way to start listening. It is an outline of "
                 "the human body on which you mark what you feel and where you feel it. Over time, "
                 "those small marks become a map, and the map shows you patterns you could not see "
                 "before. This guide walks you through the five questions that make the practice "
                 "work: <b>what</b> a body chart is, <b>why</b> it helps, <b>how</b> to use it, "
                 "<b>where</b> to look, and <b>when</b> to chart.")))
    chapters.append(epub_chapter("The Moon Cycle",
        esc_para("Eight phases, one quiet rhythm: New Moon, Waxing Crescent, First Quarter, "
                 "Waxing Gibbous, Full Moon, Waning Gibbous, Last Quarter, Waning Crescent. "
                 "If you enjoy cosmic rhythms, you can note the moon phase on each chart and see "
                 "whether you notice anything — a curious experiment, not a rule. The same eight "
                 "phases open each Part of this guide, one phase at a time.")))
    chapters.append(epub_chapter("Part 1: WHAT Is a Body Chart?",
        esc_para("A body chart is a front-and-back outline of the body that you fill in with colors, "
                 "symbols, words, or numbers to show sensations and feelings. There are three common "
                 "styles: <b>Sensation maps</b> — you mark physical sensations such as tension, "
                 "warmth, tingling, heaviness, tightness, lightness, or numbness. <b>Emotion maps</b> "
                 "— you mark where you feel emotions such as anxiety, joy, sadness, anger, or calm. "
                 "<b>Combined maps</b> — you track both, which is the style this guide recommends "
                 "for beginners.")
        + esc_para("What a body chart is <b>not</b>: it is not a medical record or a diagnostic test. "
                   "It is not a way to “decode” your body with certainty. Two people can feel the "
                   "same emotion in completely different places. It is not about right or wrong "
                   "answers. Whatever you notice is valid information. The goal is awareness, not "
                   "analysis. You are collecting data about yourself, gently and without judgment.")))
    chapters.append(epub_chapter("Part 2: WHY Chart Your Body?",
        "".join(esc_para("<b>%s</b> %s" % (t, x)) for t, x in [
            ("1. It builds body awareness.",
             "Noticing sensations is a skill. The more you practice, the earlier you catch stress, "
             "fatigue, or overwhelm, often before your thoughts do."),
            ("2. It gives feelings a place to land.",
             "Emotions can feel huge and shapeless. Putting a color on a chest or a mark on a stomach "
             "makes them concrete and easier to sit with."),
            ("3. It reveals patterns.",
             "After a few weeks, you may see that your shoulders tighten every Sunday evening, or "
             "that your stomach flutters before certain meetings. Patterns turn vague stress into "
             "something you can plan around."),
            ("4. It supports calmer decisions.",
             "Pausing to scan your body creates a small gap between feeling and reacting."),
            ("5. It gives you better words.",
             "If you ever talk with a doctor or therapist, a chart can help you describe what you "
             "have been noticing: where, how strong, how often, and what was happening at the time."),
            ("6. It is simple and cheap.",
             "All you need is a printed outline or a notes page, and five minutes."),
        ])))
    key_rows = "".join(
        '<tr><td style="background:%s;color:#fff"><b>%s</b></td><td>%s</td></tr>'
        % (c, n, m) for n, c, m in COLOR_KEY)
    chapters.append(epub_chapter("Part 3: HOW to Use a Body Chart",
        "<h2>The Five-Step Body Scan Chart</h2>"
        + esc_para("<b>Step 1: Settle (1 minute).</b> Sit or lie down. Take three slow breaths. Let "
                   "your eyes soften or close.")
        + esc_para("<b>Step 2: Scan (2 minutes).</b> Move your attention slowly from the top of your "
                   "head to your feet. Do not fix anything. Just notice. Where is there tension, "
                   "warmth, buzzing, heaviness, or ease? Where do you feel nothing at all?")
        + esc_para("<b>Step 3: Mark (2 minutes).</b> On your chart, mark what you noticed. Use your "
                   "own system, or the starter key below.")
        + esc_para("<b>Step 4: Name (1 minute).</b> Next to each mark, write one word for the "
                   "sensation (tight, fluttery, heavy, warm) and, if one comes to you, one word for a "
                   "feeling (nervous, sad, excited, calm).")
        + esc_para("<b>Step 5: Note the context (1 minute).</b> Write the date, time, and what was "
                   "going on: what you had just done, eaten, read, or talked about, and how much you "
                   "slept.")
        + "<h2>A Starter Color Key</h2><p>You can use colored pencils, markers, or just symbols.</p>"
        + "<table><tr><th>Color</th><th>Suggested meaning</th></tr>%s</table>" % key_rows
        + "<blockquote>This key is only a suggestion. Your own system is the right one.</blockquote>"
        + "<h2>Rate the Intensity</h2>"
        + esc_para("Add a number from 1 (barely there) to 5 (very strong) beside each mark. Numbers "
                   "make it easier to compare charts across weeks.")
        + "<h2>Tips for Success</h2>"
        + esc_para("<b>Keep it quick.</b> Five minutes beats a perfect chart you never finish.")
        + esc_para("<b>Be curious, not critical.</b> “Interesting, my jaw is tight” works better "
                   "than “Why am I always tense?”")
        + esc_para("<b>Include the good.</b> Mark places that feel warm, calm, or strong too, not "
                   "only discomfort.")
        + esc_para("<b>Do not force an interpretation.</b> A mark does not need a meaning yet. "
                   "Patterns appear on their own with time.")))
    chapters.append(epub_chapter("Part 4: WHERE in the Body to Look",
        esc_para("These are common places people notice sensations and what people often report "
                 "there. They are starting points for curiosity, not rules or diagnoses. Your body "
                 "may tell a different story, and that is fine.")
        + "".join("<h3>%s</h3>%s" % (t, esc_para(x)) for t, x in [
            ("Head, Face, and Jaw",
             "People often report pressure, tightness, clenching, or a “busy” feeling here during "
             "stress, concentration, or overthinking. Notice the forehead, eyes, temples, and jaw."),
            ("Throat and Neck",
             "Many people feel tightness, a lump, or dryness when they are holding back words, "
             "feeling emotional, or nervous about speaking up."),
            ("Shoulders and Upper Back",
             "A common place to carry stress and responsibility. Raised, rounded, or tight shoulders "
             "often show up after long days or when you feel overloaded."),
            ("Chest and Heart Area",
             "People describe warmth, tightness, fluttering, heaviness, or spaciousness here. It is "
             "a frequent place to notice strong emotions, both pleasant and difficult. If you ever "
             "have chest pain or pressure that worries you, seek medical care right away rather than "
             "charting it."),
            ("Stomach and Gut",
             "Often linked in everyday language to nerves, excitement, and “gut feelings.” Many "
             "people notice fluttering, knots, or hollowness here when anticipating something."),
            ("Hips and Lower Back",
             "People often notice tightness or heaviness here after long sitting, physical strain, "
             "or feeling stuck, unsupported, or tired."),
            ("Arms and Hands",
             "Tingling, restlessness, or clenched fists can show up with nervous energy, "
             "frustration, or a wish to act or hold on."),
            ("Legs and Feet",
             "Heaviness, restlessness, or a wish to move or run may appear with anxiety or fatigue. "
             "Grounded, steady feet are one way people describe feeling calm and secure."),
            ("The Spaces Between",
             "Notice the places you feel <b>nothing</b>. Numbness or blankness is information too. "
             "Some people notice they disconnect from a part of the body during stressful periods."),
        ])))
    chapters.append(epub_chapter("Part 5: WHEN to Chart",
        esc_para("Consistency matters more than length. Pick one or two moments that fit your life.")
        + "".join(esc_para("<b>%s</b> %s" % (t, x)) for t, x in [
            ("Daily check-ins.",
             "Morning or evening works well. A morning chart shows how you start the day. An "
             "evening chart shows what the day left in your body."),
            ("Before and after events.",
             "Chart before a stressful meeting, a difficult conversation, or an exam, and again "
             "afterward. Comparing the two is often eye-opening."),
            ("When a strong feeling arrives.",
             "If you feel suddenly anxious, angry, or overwhelmed, a quick chart can help you slow "
             "down and get your bearings."),
            ("On a weekly rhythm.",
             "A once-a-week review of your charts is where patterns tend to show up most clearly."),
            ("Around natural cycles.",
             "Many people like to track alongside a rhythm that matters to them, such as their "
             "menstrual cycle, the moon phases, the seasons, or the days of the week. If you enjoy "
             "cosmic rhythms, you can note the moon phase on each chart and see whether you notice "
             "anything. Treat it as a curious experiment rather than a rule."),
            ("When not to chart.",
             "If scanning your body feels frightening, overwhelming, or brings up painful memories, "
             "stop. You do not have to push through. Consider doing this practice with the support "
             "of a therapist, especially one trained in body-based approaches."),
        ])))
    chapters.append(epub_chapter("Part 6: Reading Your Charts Over Time",
        esc_para("After two weeks of charts, set aside ten minutes and lay them side by side.")
        + "<p><b>Ask yourself:</b></p><ol><li>Which areas show up again and again?</li>"
          "<li>What was happening in my life on the days a certain area lit up?</li>"
          "<li>Are there times of day or days of the week that look different?</li>"
          "<li>What helped? Look at the charts where tension eased and note what came before.</li>"
          "<li>What surprised me?</li></ol>"
        + esc_para("<b>Keep your conclusions loose.</b> Write “I notice” rather than “This means.” "
                   "For example: “I notice my shoulders tighten on days I skip lunch,” not “My "
                   "shoulders hold my anxiety.”")
        + esc_para("<b>Share it if you want.</b> Bringing charts to a doctor or therapist can help "
                   "them understand your experience.")))
    chapters.append(epub_chapter("Part 7: Soothing Practices",
        esc_para("After charting, you can try a small, gentle practice. Choose what feels good and "
                 "skip what does not.")
        + "".join(esc_para("<b>%s</b> %s" % (t, x)) for t, x in [
            ("Slow breathing.", "Inhale for four counts, exhale for six. Repeat five times."),
            ("Gentle stretching.", "Roll your shoulders, tilt your neck, open your chest."),
            ("Warmth.", "A warm cup of tea, a heating pad, or a warm shower."),
            ("Hand on the spot.", "Rest a hand on the area you noticed and breathe with kind attention."),
            ("Movement.", "A short walk, shaking out your hands and arms, or dancing to one song."),
            ("Grounding.", "Press your feet into the floor and name five things you can see."),
            ("Rest.", "Sometimes the body is simply asking for sleep or a break."),
        ])
        + '<p class="small">These are everyday self-care ideas, not treatments.</p>'))
    day_items = "".join("<li><b>%s</b> %s</li>" % (t, x) for t, x in CHECKLIST_DAYS)
    chapters.append(epub_chapter("Part 8: 7-Day Starter Plan",
        "<ol>%s</ol>" % day_items))
    chapters.append(epub_chapter("Frequently Asked Questions",
        "".join("<h3>%s</h3>%s" % (q, esc_para(a)) for q, a in [
            ("Do I need to be good at drawing?", "No. Dots, scribbles, and words are plenty."),
            ("What if I feel nothing?",
             "That is a valid result. Note it, and try again later. Awareness grows with practice."),
            ("Can a body chart tell me what is wrong with me?",
             "No. It cannot diagnose anything. It helps you notice and describe your experience."),
            ("How long should each chart take?", "Five to ten minutes is enough."),
            ("What if charting makes me more anxious?",
             "Stop, take a few slow breaths, and look around the room at something neutral. You can "
             "try again another day, or work with a professional."),
            ("Can I do this with a partner or child?",
             "Yes, many people find it helpful. For children, keep it playful and use simple words."),
        ])))
    chapters.append(epub_chapter("Closing Thoughts",
        esc_para("You do not need to fix your body or decode it perfectly. You only need to listen "
                 "with kindness. A few minutes of attention, a few colored marks, and a bit of "
                 "patience can turn a stream of vague feelings into a map you can actually use. "
                 "Start with today. Take three breaths, scan from head to toe, and make your first "
                 "mark.")))
    chapters.append(epub_chapter("Daily Body Chart Log",
        esc_para("Date: ______ &nbsp; Time: ______ &nbsp; Moon phase / cycle day (optional): ______ "
                 "&nbsp; Sleep last night (hours): ______ &nbsp; Energy (1 to 5): ______ &nbsp; Mood "
                 "(1 to 5): ______")
        + "<table><tr><th>Body area</th><th>Sensation word</th><th>Feeling word</th>"
          "<th>Intensity (1–5)</th></tr>"
        + "".join("<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>" for _ in range(6))
        + "</table>"
        + esc_para("One “I notice” sentence: ______________________________")
        + esc_para("What was happening just before? What helped (if anything)? "
                   "______________________________")))
    chapters.append(epub_chapter("About LunaAura",
        esc_para("LunaAura is a small, quiet corner of the internet for slowing down. It began as a "
                 "place to follow the moon, breathe for a minute, and write things down — and it grew "
                 "into a little shop of printable rituals and guides for winding down, made to fit "
                 "into real evenings, not perfect ones.")
        + esc_para("This guide is part of that shop: a simple tool for noticing what your body is "
                   "already telling you, and for keeping a gentle record of it. Everything here is "
                   "for self-reflection and general wellness only — a way to listen with kindness, "
                   "not a way to diagnose or fix.")
        + esc_para('You can find the rest of the Ritual Shop, the moon forecast, the journal, and '
                   'your chart at <a href="https://lunaaura.online">lunaaura.online</a>.')))

    for ch in chapters:
        ch.add_item(style)
        book.add_item(ch)
    book.toc = [(epub.Section("The Body Chart Guide"), chapters)]
    book.spine = ["cover", "nav"] + chapters
    book.add_item(epub.EpubNcx())
    book.add_item(epub.EpubNav())

    path = os.path.join(OUT, "body-chart-guide.epub")
    epub.write_epub(path, book)
    print("built body-chart-guide.epub")
    return path


if __name__ == "__main__":
    import sys
    only = sys.argv[1] if len(sys.argv) > 1 else "all"
    cover = None
    if only in ("all", "cover"):
        cover = build_cover_image()
    if only in ("all", "book"):
        build_book()
    if only in ("all", "pack"):
        build_pack()
    if only in ("all", "epub"):
        if cover is None:
            cover = os.path.join(IMG, "body-chart-guide-cover-1600.jpg")
        build_epub(cover)
    print("done")

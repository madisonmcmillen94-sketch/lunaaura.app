#!/usr/bin/env python3
"""Build the LunaAura Ritual Shop product PDFs (Phase 0 content).

Run: ~/workspace/.pdfvenv/bin/python scripts/build-shop-pdfs.py
Outputs into public/shop/*.pdf. All copy is original, wellness wording
only — no medical claims, no promised outcomes. Every PDF carries the
shop disclaimer.
"""
import os
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle,
    KeepTogether, Image,
)
from reportlab.pdfgen import canvas as pdfcanvas

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "shop")
IMG = os.path.join(OUT, "images")

INDIGO = colors.HexColor("#1e1b4b")
INDIGO2 = colors.HexColor("#2e2a6b")
LAVENDER = colors.HexColor("#b7a6d9")
LAV_LIGHT = colors.HexColor("#efeaf7")
CREAM = colors.HexColor("#f7f3e8")
GOLD = colors.HexColor("#c9a227")
INK = colors.HexColor("#241f3d")
MUTED = colors.HexColor("#6b6486")

DISCLAIMER = (
    "For relaxation and self-reflection only. Not medical or mental health advice. "
    "If you are in crisis, contact a licensed professional or local emergency services."
)

S_TITLE = ParagraphStyle("title", fontName="Helvetica-Bold", fontSize=26, leading=32, textColor=INDIGO, alignment=TA_LEFT, spaceAfter=6)
S_SUB = ParagraphStyle("sub", fontName="Helvetica-Oblique", fontSize=12, leading=16, textColor=MUTED, alignment=TA_LEFT, spaceAfter=10)
S_H1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=15, leading=19, textColor=INDIGO, spaceBefore=14, spaceAfter=6)
S_H2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=12.5, leading=16, textColor=INDIGO2, spaceBefore=10, spaceAfter=4)
S_BODY = ParagraphStyle("body", fontName="Helvetica", fontSize=11, leading=16, textColor=INK, spaceAfter=6)
S_SMALL = ParagraphStyle("small", fontName="Helvetica", fontSize=9.5, leading=13, textColor=MUTED, spaceAfter=4)
S_STEP = ParagraphStyle("step", fontName="Helvetica", fontSize=11, leading=16, textColor=INK, leftIndent=18, spaceAfter=4)
S_CENTER = ParagraphStyle("center", fontName="Helvetica", fontSize=11, leading=16, textColor=INK, alignment=TA_CENTER, spaceAfter=6)
S_COVER_TITLE = ParagraphStyle("ctitle", fontName="Helvetica-Bold", fontSize=30, leading=36, textColor=colors.white, alignment=TA_CENTER)
S_COVER_SUB = ParagraphStyle("csub", fontName="Helvetica-Oblique", fontSize=13, leading=18, textColor=colors.HexColor("#e9e4f5"), alignment=TA_CENTER)


def footer(canv: pdfcanvas.Canvas, doc):
    canv.saveState()
    canv.setFont("Helvetica", 8)
    canv.setFillColor(MUTED)
    canv.drawCentredString(LETTER[0] / 2, 0.55 * inch, DISCLAIMER)
    canv.drawCentredString(LETTER[0] / 2, 0.38 * inch, f"LunaAura Ritual Shop  ·  page {doc.page}")
    canv.restoreState()


def cover_footer(canv: pdfcanvas.Canvas, doc):
    canv.saveState()
    canv.setFont("Helvetica", 8)
    canv.setFillColor(colors.HexColor("#8e85a8"))
    canv.drawCentredString(LETTER[0] / 2, 0.55 * inch, DISCLAIMER)
    canv.restoreState()


def build(filename, story, cover=False):
    path = os.path.join(OUT, filename)
    doc = SimpleDocTemplate(
        path, pagesize=LETTER,
        leftMargin=0.9 * inch, rightMargin=0.9 * inch,
        topMargin=0.8 * inch, bottomMargin=0.9 * inch,
        title=os.path.splitext(filename)[0].replace("-", " ").title(),
        author="LunaAura",
    )
    doc.build(story, onFirstPage=cover_footer if cover else footer,
              onLaterPages=footer)
    print(f"built {filename} ({doc.page} pages)")
    return path


def cover_page(title, subtitle, image_name):
    """Full-bleed-ish dark cover with the product image and title."""
    img_path = os.path.join(IMG, image_name)
    story = []
    # Dark band behind the title is drawn by the table below; image on top.
    img = Image(img_path, width=4.6 * inch, height=4.6 * inch)
    img.hAlign = "CENTER"
    story.append(Spacer(1, 0.25 * inch))
    story.append(img)
    story.append(Spacer(1, 0.3 * inch))
    story.append(Paragraph(title, ParagraphStyle("ct2", parent=S_TITLE, alignment=TA_CENTER, textColor=INDIGO)))
    story.append(Paragraph(subtitle, ParagraphStyle("cs2", parent=S_SUB, alignment=TA_CENTER)))
    story.append(Spacer(1, 0.15 * inch))
    story.append(Paragraph("LunaAura Ritual Shop", ParagraphStyle("cb", parent=S_SMALL, alignment=TA_CENTER)))
    return story


def steps(items):
    out = []
    for i, s in enumerate(items, 1):
        out.append(Paragraph(f"<b>{i}.</b>&nbsp;&nbsp;{s}", S_STEP))
    return out


def ritual_section(name, phase_line, intro, steps_list, minutes="About 10 minutes"):
    story = [
        Paragraph(name, S_H1),
        Paragraph(phase_line, ParagraphStyle("pl", parent=S_SMALL, textColor=GOLD)),
        Paragraph(intro, S_BODY),
        Paragraph(minutes + " · Find a quiet spot, sit or stand comfortably.", S_SMALL),
    ]
    story.extend(steps(steps_list))
    story.append(Paragraph("Close by noticing one slow breath, in and out, before you move on.", S_BODY))
    return story

# ---------------------------------------------------------------------------
# 1. Moon Phase Release Rituals — 8 rituals
# ---------------------------------------------------------------------------
RITUALS = [
    ("New Moon — Begin Again, Gently",
     "The sky is dark; the month is new.",
     "A quiet start. This ritual is for the night the moon is new, when there is very little to look at and very little to do. It is a short practice for winding down at the beginning of something.",
     ["Sit down and let your hands rest in your lap. Feel the weight of them.",
      "Breathe in slowly through your nose for a count of four, then out through your mouth for a count of six. Repeat four times.",
      "Roll your shoulders up toward your ears, hold for a breath, then let them fall. Do it twice.",
      "Scan slowly from the top of your head to your toes, noticing where you feel tight or heavy — just noticing, nothing to fix.",
      "Choose one word for how you would like the next few weeks to feel — steady, soft, open — and say it quietly to yourself."]),
    ("Waxing Crescent — A Small Step",
     "A thin sliver of light returns.",
     "A short practice for a night when things are just beginning to grow. Keep it small on purpose: one breath, one stretch, one next step.",
     ["Stand or sit tall and breathe in for four, out for six, four times.",
      "Stretch your arms up over your head, then let them float back down. Repeat three times.",
      "Roll your neck slowly — ear toward one shoulder, then the other — easy and slow.",
      "Rub your palms together until they feel warm, then rest them over your eyes for three breaths.",
      "Name one small thing you could do tomorrow, just one, and let the rest wait."]),
    ("First Quarter — Steady in the Middle",
     "Half lit, half dark — the month is underway.",
     "A practice for the middle of the climb, when energy is up and the list is long. It is a short pause for winding down before you carry on.",
     ["Plant both feet on the floor and notice the pressure under them.",
      "Breathe in for four, hold for two, out for six. Repeat four times.",
      "Reach both arms out to the sides and open your chest, then cross your arms and give yourself a slow squeeze. Repeat three times.",
      "Turn your head slowly left, then right, then look straight ahead.",
      "Notice one thing in the room you can see, one sound you can hear, and one thing you can feel. Then carry on."]),
    ("Waxing Gibbous — Gathering Light",
     "Nearly full, still growing.",
     "A practice for the nights just before the full moon, when everything feels close to ready. Slow down and notice what is already here.",
     ["Breathe in for four, out for six, five times, letting the out-breath last a little longer each time.",
      "Sit tall and twist gently to one side, breathing into the turn, then to the other side.",
      "Place one hand on your chest and one on your belly. Feel them rise and fall together for four breaths.",
      "Stretch your fingers wide, then curl them into soft fists. Repeat five times.",
      "Name one thing that has gone well this week — small counts — and let it sit with you for a breath."]),
    ("Full Moon — Let It Be Bright",
     "The whole moon is lit.",
     "A practice for the full moon night. Everything feels bigger under a full moon, so this one is slow on purpose: breath, a wide stretch, and a slow scan from head to toe.",
     ["Stand with your feet hip-width apart and breathe in for four, out for six, five times.",
      "Reach your arms wide, as if you are making room, then let them rest at your sides.",
      "Walk slowly in place for a minute, feeling each foot land and lift.",
      "Scan from the top of your head down to your toes, pausing wherever you notice holding, and let one slow breath reach that spot.",
      "Set down one thing you have been carrying in your mind — just for tonight — and notice the quiet that follows."]),
    ("Waning Gibbous — Sort It Softly",
     "The light begins to thin.",
     "A practice for the days after the full moon, when it is time to sort what stays and what can be set down. Gentle, unhurried, and short.",
     ["Sit comfortably and breathe in for four, out for six, four times.",
      "Unclench your jaw — let your lips part slightly and your tongue rest.",
      "Drop your shoulders, then roll them back slowly three times.",
      "Open and close your hands five times, slowly, as if you are letting something slip through your fingers.",
      "Think of one thing you can set down this week — a task, a worry, a plan — and picture it resting on a shelf instead of in your hands."]),
    ("Last Quarter — Make a Little Room",
     "Half lit again, now letting go.",
     "A practice for the last quarter, when the month is winding down. It is about making a little room — in your body, in your evening, in your week.",
     ["Breathe in for four, out for six, five times.",
      "Sit tall and stretch your spine long, then soften and round forward, then sit tall again. Repeat three times.",
      "Press your palms together in front of your chest, hold for three breaths, then release.",
      "Stretch your legs out in front of you and point and flex your feet five times.",
      "Look around the room and notice one small thing you could tidy or put away tomorrow. Let that be enough."]),
    ("Waning Crescent — Rest Before the Dark",
     "A thin sliver remains, then the sky goes dark.",
     "A practice for the last nights of the moon cycle. This one is for rest: slow breath, a long body scan, and an early finish.",
     ["Lie down or sit back in a chair and close your eyes if that feels comfortable.",
      "Breathe in for four, out for eight, five times — the longest out-breath of the month.",
      "Scan slowly from your toes up to the top of your head, letting each part of your body soften as you pass it.",
      "Place both hands on your belly and feel it rise and fall for five breaths.",
      "When you are ready, open your eyes slowly, stretch, and let the day end."]),
]


def build_rituals():
    story = cover_page(
        "Moon Phase Release Rituals",
        "Eight printable body-based rituals — one for each moon phase. Breath, gentle movement, and a slow body scan. A short practice for winding down, timed to the moon cycle.",
        "moon-phase-release-rituals.jpg",
    )
    story.append(PageBreak())
    story.append(Paragraph("How to use these rituals", S_H1))
    story.append(Paragraph(
        "Each ritual takes about ten minutes. Print the page for the moon phase you are in, or read it from your phone. "
        "You do not need anything special — a quiet spot, a chair or a bit of floor, and ten minutes. "
        "Move at your own pace, and skip any step that does not feel comfortable. "
        "The rituals are written to support relaxation and grounding, one phase at a time.", S_BODY))
    story.append(Paragraph(
        "The eight phases, in order: New Moon, Waxing Crescent, First Quarter, Waxing Gibbous, "
        "Full Moon, Waning Gibbous, Last Quarter, Waning Crescent. One cycle, one ritual each.", S_BODY))
    story.append(Paragraph("Print on standard paper — each ritual fits on one page.", S_SMALL))
    story.append(PageBreak())
    for name, phase, intro, st in RITUALS:
        story.extend(ritual_section(name, phase, intro, st))
        story.append(PageBreak())
    # Drop the trailing blank page.
    build("moon-phase-release-rituals.pdf", story[:-1])


# ---------------------------------------------------------------------------
# 2. Nervous System Reset Cards — 30 two-minute practices
# ---------------------------------------------------------------------------
# Each card: (title, category, [steps]). All original, all about two minutes.
CARDS = [
    ("Four-Six Breathing", "Breath", ["Breathe in through your nose for a count of four.", "Breathe out through your mouth for a count of six.", "Repeat four times, letting the out-breath stay long."]),
    ("Box of Air", "Breath", ["Breathe in for four.", "Hold for four.", "Breathe out for four.", "Rest for four — then repeat twice."]),
    ("The Long Sigh", "Breath", ["Breathe in slowly through your nose.", "Let the breath out in one long, easy sigh through your mouth.", "Do it three times."]),
    ("Belly Balloon", "Breath", ["Rest one hand on your belly.", "Breathe in and feel your belly rise under your hand.", "Breathe out and feel it fall. Repeat five times."]),
    ("Slow Count", "Breath", ["Breathe in for a count of three.", "Breathe out for a count of five.", "Keep going for one minute, counting quietly."]),
    ("Nose, Then Mouth", "Breath", ["Breathe in through your nose for four.", "Breathe out through your mouth for four.", "Repeat five times, keeping the breath soft."]),
    ("Three Breaths, Three Places", "Breath", ["Take one slow breath and notice your feet.", "Take one slow breath and notice your hands.", "Take one slow breath and notice your shoulders."]),
    ("Pause at the Top", "Breath", ["Breathe in slowly.", "Pause for a moment at the top of the breath.", "Breathe out slowly. Repeat four times."]),
    ("Five Things I See", "Senses", ["Look around and name five things you can see.", "Say them quietly to yourself, one at a time.", "Notice the colours and shapes as you go."]),
    ("Four Things I Feel", "Senses", ["Notice four things you can feel right now — the chair, your clothes, the air, the floor.", "Touch each one if you can, and name it."]),
    ("Three Sounds", "Senses", ["Close your eyes for a moment and listen.", "Name three sounds you can hear, near or far.", "Open your eyes and carry on."]),
    ("Warm Hands", "Senses", ["Rub your palms together until they feel warm.", "Cup them gently over your closed eyes.", "Hold them there for three slow breaths."]),
    ("Cold Water Pause", "Senses", ["Run cold water over your wrists for about thirty seconds.", "Notice the temperature and the feeling of the water.", "Dry your hands slowly."]),
    ("One Small Taste", "Senses", ["Take a sip of water or a small bite of something.", "Notice the temperature, the texture, and the taste.", "Swallow slowly and notice the aftertaste."]),
    ("Smell Something Kind", "Senses", ["Find something with a gentle scent nearby — soap, tea, a plant.", "Hold it close and breathe it in slowly, three times.", "Notice what the scent reminds you of, if anything."]),
    ("Grounding Texture", "Senses", ["Pick up something with an interesting texture — fabric, wood, stone.", "Run your fingers over it slowly for a minute.", "Notice the ridges, the smoothness, the weight."]),
    ("Shoulder Roll", "Movement", ["Roll your shoulders up, back, and down, slowly.", "Do it five times, then reverse direction for five more."]),
    ("Neck Ease", "Movement", ["Drop your right ear toward your right shoulder.", "Hold for three breaths, then switch sides.", "Move slowly — never force the stretch."]),
    ("Shake It Out", "Movement", ["Shake your hands loosely for ten seconds.", "Shake one leg, then the other.", "Stand still and notice the tingle settling."]),
    ("Reach and Fold", "Movement", ["Reach both arms up high and stretch tall.", "Fold forward gently, letting your arms hang.", "Roll back up slowly, one vertebra at a time."]),
    ("Slow Walk", "Movement", ["Walk slowly across the room, heel to toe.", "Feel each foot land, roll, and lift.", "Walk back the same way, just as slowly."]),
    ("Chair Stretch", "Movement", ["Sit tall and stretch your arms out to the sides.", "Twist gently to the right, hold for three breaths, then to the left.", "Sit tall again and breathe."]),
    ("Toe Wiggle", "Movement", ["Wiggle your toes inside your shoes for ten seconds.", "Spread them wide, then curl them.", "Press your feet flat on the floor and notice the ground."]),
    ("Notice the Room", "Noticing", ["Look around the room and find one thing that is round.", "Find one thing that is soft.", "Find one thing that is older than you."]),
    ("Name the Feeling", "Noticing", ["Ask yourself: what am I feeling right now, in one word?", "Say the word quietly.", "Notice where in your body you feel it most."]),
    ("One Good Thing", "Noticing", ["Think of one thing today that went even slightly well.", "Hold it in mind for three slow breaths.", "Let the rest of the day wait."]),
    ("Hands in Lap", "Noticing", ["Rest your hands in your lap, palms down.", "Notice their weight and warmth.", "Turn them palms up and notice the difference."]),
    ("The Next Minute", "Noticing", ["Ask yourself: what does the next minute need from me?", "Do only that one thing.", "Let the rest wait until the minute is done."]),
    ("Sky Check", "Noticing", ["Look out a window or step outside.", "Notice the sky — its colour, its clouds, its light.", "Take three slow breaths while you look."]),
    ("Feet on the Floor", "Noticing", ["Press both feet flat on the floor.", "Notice the pressure under your heels and toes.", "Rock gently forward and back, feeling the ground hold you."]),
]


def card_table(card, num):
    title, category, st = card
    inner = [
        [Paragraph(f"<b>Card {num} · {category}</b>", ParagraphStyle("cn", parent=S_SMALL, textColor=GOLD))],
        [Paragraph(title, ParagraphStyle("ct", parent=S_H1, spaceBefore=2, spaceAfter=4))],
    ]
    for i, s in enumerate(st, 1):
        inner.append([Paragraph(f"<b>{i}.</b>&nbsp;&nbsp;{s}", S_STEP)])
    inner.append([Paragraph("About two minutes · A short practice for winding down.", S_SMALL)])
    t = Table(inner, colWidths=[6.5 * inch])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LAV_LIGHT),
        ("BOX", (0, 0), (-1, -1), 1, LAVENDER),
        ("LINEBELOW", (0, 0), (-1, 0), 1, LAVENDER),
        ("LEFTPADDING", (0, 0), (-1, -1), 14),
        ("RIGHTPADDING", (0, 0), (-1, -1), 14),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("ROUNDEDCORNERS", [6, 6, 6, 6]),
    ]))
    return t


def build_cards():
    story = cover_page(
        "Nervous System Reset Cards",
        "Thirty two-minute grounding practices as a printable deck. Pull a card, follow the steps, and carry on. A short practice for winding down, made to fit between things.",
        "nervous-system-reset-cards.jpg",
    )
    story.append(PageBreak())
    story.append(Paragraph("How to use the deck", S_H1))
    story.append(Paragraph(
        "Print the deck, cut along the lines, and keep the cards somewhere easy to reach — a desk drawer, a bedside table, "
        "a bag. When the day feels fast, pull a card and follow its steps. Each practice takes about two minutes. "
        "There is no right order and no score to keep. If a card does not suit the moment, put it back and pull another.", S_BODY))
    story.append(Paragraph(
        "The cards fall into four kinds: Breath, Senses, Movement, and Noticing. Breath cards slow the breathing down. "
        "Senses cards bring attention to what you can see, hear, feel, smell, or taste right now. Movement cards loosen "
        "the shoulders, neck, hands, and feet. Noticing cards pause the rush for a minute and let you look around.", S_BODY))
    story.append(Paragraph("Print on card stock if you have it; ordinary paper works too. Cut each card out along the border.", S_SMALL))
    story.append(PageBreak())
    for i in range(0, 30, 2):
        pair = [card_table(CARDS[i], i + 1)]
        if i + 1 < 30:
            pair.append(Spacer(1, 0.3 * inch))
            pair.append(card_table(CARDS[i + 1], i + 2))
        story.append(KeepTogether(pair))
        if i + 2 < 30:
            story.append(PageBreak())
    build("nervous-system-reset-cards.pdf", story)

# ---------------------------------------------------------------------------
# 3. Moon Sign Body Guides — 12 signs, one guide each + a bundle
# ---------------------------------------------------------------------------
# Dates are the usual Sun-sign date ranges, used here only as a way to find
# your Moon sign guide. "How the body asks for safety" is written as a
# gentle, reflective description of common patterns — not a diagnosis and
# not a promise. Practices are original and take about five minutes each.
SIGNS = [
    ("Aries", "Mar 21 – Apr 19",
     "Quick to move, quick to feel.",
     "With the Moon in Aries, the body often runs ahead of the mind. Energy arrives fast — a surge to act, to answer, to fix — and tension tends to gather in the jaw, the shoulders, and the hands. Rest can feel like falling behind, so the body stays ready even when the day is done. Safety, for this Moon sign, often asks for a clear start and a clear stop: a beginning you can feel and an ending you can trust.",
     [("Slow the Surge", "Breathe in for four, out for six, five times. Let the out-breath be the brake — slow, steady, unhurried."),
      ("Unclench", "Open your jaw, drop your shoulders, and spread your fingers wide. Hold for three breaths, then let everything soften."),
      ("One Thing at a Time", "Pick the single next thing. Do it, then pause for one slow breath before choosing the next.")]),
    ("Taurus", "Apr 20 – May 20",
     "Steady through the senses.",
     "With the Moon in Taurus, the body steadies through what it can touch, taste, and smell. Comfort is physical — a warm drink, a soft blanket, a familiar room — and when comfort is missing, tension tends to settle in the neck and the throat, as if the body is holding its ground. Safety, for this Moon sign, often asks for something solid and unhurried: a chair that holds you, a meal eaten slowly, a pace that does not rush.",
     [("Neck Ease", "Drop one ear toward one shoulder and hold for three breaths. Switch sides. Move slowly, never forcing it."),
      ("Five Senses, Slowly", "Name one thing you can see, hear, feel, smell, and taste — one at a time, without rushing."),
      ("A Slow Sip", "Make a warm drink and take five slow sips, noticing the warmth in your hands and the taste on your tongue.")]),
    ("Gemini", "May 21 – Jun 20",
     "A busy mind, restless hands.",
     "With the Moon in Gemini, the mind runs in several directions at once — ideas, messages, half-finished thoughts — and the body keeps pace: restless hands, a tapping foot, a head full of chatter at bedtime. Tension tends to gather in the hands, the wrists, and the shoulders. Safety, for this Moon sign, often asks for one channel at a time: one conversation, one page, one breath, one thing.",
     [("Hands Still", "Rest your hands flat on your thighs, palms down, and feel their weight for five slow breaths."),
      ("One Page", "Read one page of a book, slowly, without checking anything else. Then put the book down."),
      ("Write It Down", "Write the three thoughts circling loudest on a scrap of paper. Fold it up. They will keep until tomorrow.")]),
    ("Cancer", "Jun 21 – Jul 22",
     "Held close, held in the chest.",
     "With the Moon in Cancer, feelings sit close to the surface and the body holds them close, too — in the chest, the belly, the arms that want to wrap around something. When the people you love are far away or the day feels unkind, the body can feel hollow or heavy. Safety, for this Moon sign, often asks for warmth and closeness: a blanket, a hand on your own chest, a room that feels like yours.",
     [("Hand on Heart", "Rest one hand on your chest and one on your belly. Breathe slowly for five breaths, feeling them rise and fall."),
      ("A Warm Wrap", "Wrap yourself in a blanket or shawl and sit for two minutes, noticing the warmth around your shoulders."),
      ("A Kind Word", "Say one kind sentence to yourself, out loud or in your head — the kind you would say to a friend.")]),
    ("Leo", "Jul 23 – Aug 22",
     "The heart leads; the chest holds.",
     "With the Moon in Leo, the heart leads — big feelings, big gestures, a wish to be seen and to matter. When that wish goes unmet, the body can feel deflated, and tension tends to gather in the chest and the upper back, as if the posture itself is holding something in. Safety, for this Moon sign, often asks for warmth without an audience: a slow stretch, a deep breath, a moment that is only yours.",
     [("Open the Chest", "Reach your arms wide to the sides, breathe in, and hold for three breaths. Let them rest."),
      ("Stand Tall, Then Soften", "Stand tall for three breaths, then soften your knees and shoulders and let yourself be ordinary for a minute."),
      ("A Small Spotlight", "Do one small thing you enjoy — a song, a stretch, a favourite drink — just for yourself, without showing anyone.")]),
    ("Virgo", "Aug 23 – Sep 22",
     "Details first, rest second.",
     "With the Moon in Virgo, the mind notices everything that needs fixing — the crooked picture, the unanswered message, the plan with a loose end — and the body follows, holding tension in the stomach and the gut, as if it is braced for the next detail. Rest can feel like something to earn. Safety, for this Moon sign, often asks for one thing done well and then done: a small task finished, a list shortened, a breath taken without counting it.",
     [("Belly Breath", "Rest both hands on your belly. Breathe in and feel it rise, breathe out and feel it fall. Repeat six times."),
      ("One Small Finish", "Pick one tiny task — one drawer, one email, one dish — finish it, and stop there."),
      ("Unclench the Gut", "Stand and stretch your arms overhead, then fold forward gently and let your belly hang loose for three breaths.")]),
    ("Libra", "Sep 23 – Oct 22",
     "Balance is the body’s habit.",
     "With the Moon in Libra, the body looks for balance — between people, between work and rest, between saying yes and saying no. When things tip too far one way, tension tends to settle in the lower back and the hips, as if the body is trying to level itself. Safety, for this Moon sign, often asks for evenness: weight on both feet, a room that feels fair, a day with room for both giving and resting.",
     [("Even Weight", "Stand with your weight even on both feet. Rock gently side to side, then settle in the middle for five breaths."),
      ("Hip Circles", "Place your hands on your hips and circle them slowly, five times each way."),
      ("A Fair Hour", "Give the next hour a shape: half for what must be done, half for something easy. Keep the split.")]),
    ("Scorpio", "Oct 23 – Nov 21",
     "Deep water, held still.",
     "With the Moon in Scorpio, feelings run deep and quiet — held close, held still, rarely shown. The body can feel like still water with a strong current underneath, and tension tends to gather low: the hips, the lower belly, the places that brace. Safety, for this Moon sign, often asks for privacy and depth: a closed door, a long exhale, a practice that asks nothing of anyone else.",
     [("Long Exhale", "Breathe in for four, out for eight, five times. Let the long out-breath do the work."),
      ("Hip Ease", "Sit and open your knees wide, then close them slowly. Repeat five times, breathing into the stretch."),
      ("A Private Minute", "Sit somewhere quiet for one minute with your eyes closed. No phone, no talking, no doing — just sitting.")]),
    ("Sagittarius", "Nov 22 – Dec 21",
     "Restless legs, open sky.",
     "With the Moon in Sagittarius, the body wants room — to move, to roam, to look at something far away. Sitting still for too long can feel like being fenced in, and tension tends to gather in the hips and the thighs, as if the legs are waiting to go somewhere. Safety, for this Moon sign, often asks for movement and air: a walk, a window, a view that goes further than the room.",
     [("Walk the Room", "Walk slowly around the room, heel to toe, for two minutes. Feel each step land."),
      ("Hip Opener", "Stand and lift one knee, circle it slowly, then the other. Repeat three times each side."),
      ("Look Far Away", "Look out a window at the farthest thing you can see. Hold your gaze there for five slow breaths.")]),
    ("Capricorn", "Dec 22 – Jan 19",
     "Carrying the weight, quietly.",
     "With the Moon in Capricorn, the body carries — responsibilities, plans, other people’s needs — and it carries them well, until the load shows up in the knees, the lower back, and the shoulders. Rest can feel like dropping something important. Safety, for this Moon sign, often asks for a set-down: a chair that takes your weight, a list that can wait, a clear end to the working day.",
     [("Set It Down", "Sit in a chair and let the chair hold all of your weight. Breathe out slowly, five times, as if you are handing the load over."),
      ("Knee Ease", "Sit and straighten one leg, flex your foot, hold for three breaths. Switch legs."),
      ("A Finished Hour", "Choose an end time for today’s work and keep it. When it comes, close the book, shut the laptop, and step away.")]),
    ("Aquarius", "Jan 20 – Feb 18",
     "A buzzing mind, cool air.",
     "With the Moon in Aquarius, the mind hums — ideas, plans, big questions — and the body can feel like a wire with a current running through it. Tension tends to gather in the ankles and the calves, and in the shoulders that creep up toward the ears. Safety, for this Moon sign, often asks for space and cool air: a window open, a walk outside, a thought allowed to float without being solved.",
     [("Ankle Circles", "Lift one foot and circle the ankle slowly, five times each way. Switch feet."),
      ("Cool Air", "Step to a window or outside and breathe in cool air for five slow breaths."),
      ("Let One Thought Go", "Pick one big question and set it aside for tonight. Write it down if it helps, then close the notebook.")]),
    ("Pisces", "Feb 19 – Mar 20",
     "Drifty, dreamy, feet on the ground.",
     "With the Moon in Pisces, the edges blur — feelings blend, time slips, the day drifts like water. The body can feel floaty and far away, and tension tends to gather in the feet, as if they are trying to remember the ground. Safety, for this Moon sign, often asks for something solid underfoot: bare feet on the floor, a slow walk, a practice that brings you back to the room you are in.",
     [("Bare Feet", "Take off your shoes and stand on the floor. Feel the cool surface under your feet for five slow breaths."),
      ("Slow Walk", "Walk slowly across the room, heel to toe, feeling each step. Walk back the same way."),
      ("Name the Room", "Look around and name five things in the room, out loud, one at a time. Let the room come back into focus.")]),
]


def guide_story(sign, dates, theme, body_note, practices, include_cover=True):
    story = []
    if include_cover:
        img_path = os.path.join(IMG, "moon-sign-body-guides.jpg")
        img = Image(img_path, width=3.4 * inch, height=3.4 * inch)
        img.hAlign = "CENTER"
        story.append(Spacer(1, 0.3 * inch))
        story.append(img)
        story.append(Spacer(1, 0.25 * inch))
    story.append(Paragraph(f"{sign} Moon Sign Body Guide", S_TITLE))
    story.append(Paragraph(f"{theme} · {dates}", S_SUB))
    story.append(Paragraph("How this Moon sign’s body asks for safety", S_H1))
    story.append(Paragraph(body_note, S_BODY))
    story.append(Paragraph(
        "Read this as a gentle description, not a rule. Moon signs describe patterns people often notice in "
        "themselves — take what fits, leave what does not, and trust your own body over any guide.", S_BODY))
    story.append(Paragraph("Three practices", S_H1))
    for title, text in practices:
        story.append(Paragraph(title, S_H2))
        story.append(Paragraph(text, S_BODY))
    story.append(Paragraph(
        "Each practice takes about five minutes. Do one, or all three, at your own pace — and skip anything that "
        "does not feel comfortable.", S_SMALL))
    story.append(Paragraph("LunaAura Ritual Shop", S_SMALL))
    return story


def build_guides():
    for sign, dates, theme, body_note, practices in SIGNS:
        fname = f"moon-sign-guide-{sign.lower()}.pdf"
        build(fname, guide_story(sign, dates, theme, body_note, practices))
    # Bundle: cover + contents + all twelve guides.
    story = cover_page(
        "Moon Sign Body Guides",
        "All twelve guides in one file — how each Moon sign’s body asks for safety, plus three practices for each. A short practice for winding down, timed to the moon cycle.",
        "moon-sign-body-guides.jpg",
    )
    story.append(PageBreak())
    story.append(Paragraph("What’s inside", S_H1))
    for sign, dates, theme, _, _ in SIGNS:
        story.append(Paragraph(f"<b>{sign}</b> ({dates}) — {theme}", S_BODY))
    story.append(Paragraph(
        "Find your Moon sign in the LunaAura app (your chart shows it), or pick the guide that sounds most like you today.", S_BODY))
    for sign, dates, theme, body_note, practices in SIGNS:
        story.append(PageBreak())
        story.extend(guide_story(sign, dates, theme, body_note, practices, include_cover=False))
    build("moon-sign-body-guides-all-12.pdf", story)

# ---------------------------------------------------------------------------
# 4. Ritual Planner — December 2026
# ---------------------------------------------------------------------------
# Moon dates verified from live sources (US Eastern, Madison's timezone):
#   Last Quarter — Dec 1, 1:08 a.m. ET
#   New Moon — Dec 8, 7:52 p.m. ET
#   First Quarter — Dec 17, 12:42 a.m. ET
#   Full Moon — Dec 23, 8:28 p.m. ET
#   Last Quarter — Dec 30, 1:59 p.m. ET
# Sources: timeanddate.com Moon Phases 2026; almanac.com December 2026
# Moon Phase Calendar; calendartemplatefree.com December 2026 Moon Calendar.
# All three agree on these dates in US Eastern time.
DEC_MOON = {
    1: "Last Quarter · 1:08 a.m.",
    8: "New Moon · 7:52 p.m.",
    17: "First Quarter · 12:42 a.m.",
    23: "Full Moon · 8:28 p.m.",
    30: "Last Quarter · 1:59 p.m.",
}
WEEKDAYS = ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"]  # Dec 1, 2026 is a Tuesday

DEC_PROMPTS = {
    1: "Last Quarter: breathe in for four, out for six, five times — then set down one thing you have been carrying.",
    2: "Waning crescent: stretch your arms overhead, fold forward gently, and let your shoulders hang loose.",
    3: "Waning crescent: notice five things you can see, and name them quietly, one at a time.",
    4: "Waning crescent: take a slow walk around the room, heel to toe, feeling each step.",
    5: "Waning crescent: rest your hands in your lap and feel their weight for five slow breaths.",
    6: "Waning crescent: write one sentence about the week that is ending — then close the notebook.",
    7: "Waning crescent: roll your shoulders back five times, then let them fall and rest.",
    8: "New Moon: light a candle if you like, breathe slowly, and choose one word for December.",
    9: "Waxing crescent: stretch up tall, then fold forward — three slow rounds, breathing as you go.",
    10: "Waxing crescent: sip a warm drink slowly, noticing the warmth in your hands.",
    11: "Waxing crescent: name one small thing you would like to do this week, and one small step toward it.",
    12: "Waxing crescent: shake out your hands for ten seconds, then hold them still in your lap.",
    13: "Waxing crescent: look out a window for one minute and notice the sky, the light, the clouds.",
    14: "Waxing crescent: press your feet flat on the floor and feel the ground hold you for five breaths.",
    15: "Waxing crescent: roll your neck slowly — ear to one shoulder, then the other.",
    16: "Waxing crescent: breathe in for four, out for six, five times, letting the out-breath last longer each time.",
    17: "First Quarter: plant both feet, breathe steadily, and notice one thing that is halfway done.",
    18: "Waxing gibbous: open your chest wide, breathe in, and hold for three breaths — then rest.",
    19: "Waxing gibbous: twist gently to one side, breathe into the turn, then to the other side.",
    20: "Waxing gibbous: place one hand on your chest and one on your belly; feel them rise and fall together.",
    21: "Waxing gibbous: stretch your fingers wide, then curl them into soft fists — five slow rounds.",
    22: "Waxing gibbous: think of one thing that has gone well this week, and let it sit with you for a breath.",
    23: "Full Moon: stand tall, reach your arms wide, and take five slow breaths under the full moon’s light.",
    24: "Waning gibbous: unclench your jaw, drop your shoulders, and breathe out slowly five times.",
    25: "Waning gibbous: open and close your hands five times, slowly, as if letting something slip through.",
    26: "Waning gibbous: take a slow walk outside if you can, and notice three sounds as you go.",
    27: "Waning gibbous: wrap yourself in a blanket and sit for two minutes, noticing the warmth.",
    28: "Waning gibbous: stretch your legs out and point and flex your feet five times.",
    29: "Waning gibbous: write down one thing you can set down this week — then fold the paper and put it away.",
    30: "Last Quarter: sit tall, breathe in for four and out for six, and make a little room in your evening.",
    31: "Waning crescent: lie down, breathe in for four and out for eight, and let the year end softly.",
}


def week_table(days, moon, prompts, weekdays, month_abbr):
    rows = [[
        Paragraph("<b>Day</b>", ParagraphStyle("th", parent=S_SMALL, textColor=colors.white)),
        Paragraph("<b>Moon</b>", ParagraphStyle("th2", parent=S_SMALL, textColor=colors.white)),
        Paragraph("<b>Five-minute practice</b>", ParagraphStyle("th3", parent=S_SMALL, textColor=colors.white)),
    ]]
    for d in days:
        wd = weekdays[(d - 1) % 7]
        moon_label = moon.get(d, "—")
        rows.append([
            Paragraph(f"<b>{month_abbr} {d}</b><br/>{wd}", S_SMALL),
            Paragraph(moon_label, S_SMALL),
            Paragraph(prompts[d], ParagraphStyle("pr", parent=S_BODY, fontSize=10, leading=14)),
        ])
    t = Table(rows, colWidths=[0.85 * inch, 1.55 * inch, 4.3 * inch])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), INDIGO),
        ("BOX", (0, 0), (-1, -1), 0.75, LAVENDER),
        ("INNERGRID", (0, 0), (-1, -1), 0.5, LAVENDER),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LAV_LIGHT]),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


def build_planner_edition(month_name, year, month_abbr, moon, prompts, weekdays, weeks, filename, sources_note):
    story = cover_page(
        "Ritual Planner",
        f"{month_name} {year} — moon dates paired with a daily five-minute practice. A short practice for winding down, timed to the moon cycle.",
        "ritual-planner.jpg",
    )
    story.append(PageBreak())
    story.append(Paragraph(f"Moon dates — {month_name} {year}", S_H1))
    story.append(Paragraph(sources_note, S_BODY))
    for d, label in sorted(moon.items()):
        story.append(Paragraph(f"<b>{month_name} {d}</b> — {label}", S_BODY))
    story.append(Paragraph("How to use this planner", S_H1))
    story.append(Paragraph(
        "Each day has one five-minute practice. Do it whenever the day allows — morning, midday, or before bed. "
        "On moon-phase days, the practice is written for that phase. Print the month, pin it up, and check off each "
        "day as you go. If you miss a day, just pick up the next one — the planner is a companion, not a test.", S_BODY))
    story.append(Paragraph(f"{month_name} {year} · LunaAura Ritual Shop", S_SMALL))
    for a, b in weeks:
        story.append(PageBreak())
        story.append(Paragraph(f"{month_name} {a}–{b}, {year}", S_H1))
        story.append(week_table(list(range(a, b + 1)), moon, prompts, weekdays, month_abbr))
    build(filename, story)


def build_planner():
    build_planner_edition(
        "December", 2026, "Dec", DEC_MOON, DEC_PROMPTS, WEEKDAYS,
        [(1, 6), (7, 13), (14, 20), (21, 27), (28, 31)],
        "ritual-planner-december-2026.pdf",
        "All times are US Eastern. The moon dates below were checked against live moon-phase calendars "
        "(timeanddate.com, almanac.com, and calendartemplatefree.com — all three agree).",
    )


# ---------------------------------------------------------------------------
# 4b. Ritual Planner — January 2027
# ---------------------------------------------------------------------------
# Moon dates verified from live sources (US Eastern, Madison's timezone):
#   New Moon — Jan 7, 3:25 p.m. ET
#   First Quarter — Jan 15, 3:34 p.m. ET
#   Full Moon — Jan 22, 7:18 a.m. ET (Wolf Moon)
#   Last Quarter — Jan 29, 5:56 a.m. ET
# Sources: almanac.com January 2027 Moon Phase Calendar (Salisbury, MD —
# Eastern) and timeanddate.com Moon Phases 2027 (Florida — Eastern).
# Both agree on all four dates in US Eastern time; times agree within a
# minute (location rounding). January 1, 2027 is a Friday.
JAN_MOON = {
    7: "New Moon · 3:25 p.m.",
    15: "First Quarter · 3:34 p.m.",
    22: "Full Moon · 7:18 a.m.",
    29: "Last Quarter · 5:56 a.m.",
}
WEEKDAYS_JAN = ["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Thu"]  # Jan 1, 2027 is a Friday

JAN_PROMPTS = {
    1: "Waning crescent: breathe in for four, out for eight, five times — let the year begin slowly.",
    2: "Waning crescent: stretch your arms overhead, then fold forward gently and let your neck hang loose.",
    3: "Waning crescent: notice three sounds you can hear right now, near or far, and name them quietly.",
    4: "Waning crescent: take a slow walk around the room, heel to toe, feeling each step land.",
    5: "Waning crescent: rest one hand on your chest and one on your belly; breathe slowly for five breaths.",
    6: "Waning crescent: write one sentence about the week ahead — then close the notebook and leave it there.",
    7: "New Moon: light a candle if you like, breathe slowly, and choose one word for January.",
    8: "Waxing crescent: stretch up tall, then fold forward — three slow rounds, breathing as you go.",
    9: "Waxing crescent: sip a warm drink slowly, noticing the warmth in your hands and the taste on your tongue.",
    10: "Waxing crescent: name one small thing you would like to do this week, and one small step toward it.",
    11: "Waxing crescent: shake out your hands for ten seconds, then hold them still in your lap and breathe.",
    12: "Waxing crescent: look out a window for one minute and notice the sky, the light, the clouds.",
    13: "Waxing crescent: press your feet flat on the floor and feel the ground hold you for five breaths.",
    14: "Waxing crescent: roll your neck slowly — ear to one shoulder, then the other — easy and slow.",
    15: "First Quarter: plant both feet, breathe steadily, and notice one thing that is halfway done.",
    16: "Waxing gibbous: open your chest wide, breathe in, and hold for three breaths — then rest.",
    17: "Waxing gibbous: twist gently to one side, breathe into the turn, then to the other side.",
    18: "Waxing gibbous: place one hand on your chest and one on your belly; feel them rise and fall together.",
    19: "Waxing gibbous: stretch your fingers wide, then curl them into soft fists — five slow rounds.",
    20: "Waxing gibbous: think of one thing that has gone well this month, and let it sit with you for a breath.",
    21: "Waxing gibbous: roll your shoulders back five times, then let them fall and rest.",
    22: "Full Moon: stand tall, reach your arms wide, and take five slow breaths under the full moon’s light.",
    23: "Waning gibbous: unclench your jaw, drop your shoulders, and breathe out slowly five times.",
    24: "Waning gibbous: open and close your hands five times, slowly, as if letting something slip through.",
    25: "Waning gibbous: take a slow walk outside if you can, and notice three sounds as you go.",
    26: "Waning gibbous: wrap yourself in a blanket and sit for two minutes, noticing the warmth.",
    27: "Waning gibbous: stretch your legs out and point and flex your feet five times.",
    28: "Waning gibbous: write down one thing you can set down this week — then fold the paper and put it away.",
    29: "Last Quarter: sit tall, breathe in for four and out for six, and make a little room in your evening.",
    30: "Waning crescent: lie down, breathe in for four and out for eight, and let the month end softly.",
    31: "Waning crescent: look around the room and notice one small thing you could tidy tomorrow. Let that be enough.",
}


def build_planner_january():
    build_planner_edition(
        "January", 2027, "Jan", JAN_MOON, JAN_PROMPTS, WEEKDAYS_JAN,
        [(1, 3), (4, 10), (11, 17), (18, 24), (25, 31)],
        "ritual-planner-january-2027.pdf",
        "All times are US Eastern. The moon dates below were checked against live moon-phase calendars "
        "(almanac.com and timeanddate.com — both agree on all four dates in US Eastern time).",
    )


# ---------------------------------------------------------------------------
# 5. New Moon Starter Kit — bundle guide (the three files, used together)
# ---------------------------------------------------------------------------
def build_starter_kit():
    story = cover_page(
        "New Moon Starter Kit",
        "Moon Phase Release Rituals, Nervous System Reset Cards, and the Ritual Planner — together. Everything you need to begin.",
        "new-moon-starter-kit.jpg",
    )
    story.append(PageBreak())
    story.append(Paragraph("What’s inside", S_H1))
    story.append(Paragraph(
        "This kit brings the three first Ritual Shop pieces together. You receive three files in your Library — "
        "each one is also available on its own in the shop.", S_BODY))
    for title, text in [
        ("1 · Moon Phase Release Rituals",
         "Eight printable rituals, one for each moon phase. Breath, gentle movement, and a slow body scan — about ten minutes each."),
        ("2 · Nervous System Reset Cards",
         "Thirty two-minute grounding practices as a printable deck. Pull a card, follow the steps, and carry on."),
        ("3 · Ritual Planner — December 2026",
         "Moon dates paired with a daily five-minute practice, for the whole month."),
    ]:
        story.append(Paragraph(title, S_H2))
        story.append(Paragraph(text, S_BODY))
    story.append(Paragraph("How to use the three files together", S_H1))
    story.append(Paragraph(
        "A simple rhythm: each morning, open the Planner and read today’s five-minute practice. "
        "When the day feels fast, pull a Reset Card and take two minutes. "
        "On the night of a moon phase, print that phase’s ritual from the Rituals file and give it ten minutes. "
        "That is the whole system — a small daily practice, a quick card when you need one, and a longer ritual eight times a month.", S_BODY))
    story.append(Paragraph("Your files in the Library", S_H1))
    story.append(Paragraph(
        "Your Library lists four downloads for this kit — the guide you are reading, plus the three real files "
        "inside it. If you ever lose a file, come back to your Library and download it again.", S_BODY))
    for title, text in [
        ("This guide — New Moon Starter Kit",
         "The welcome page you are reading, with the rhythm above and a short new-moon practice to begin."),
        ("Moon Phase Release Rituals",
         "Eight printable rituals, one for each moon phase — the full file, not a sample."),
        ("Nervous System Reset Cards",
         "Thirty two-minute grounding practices as a printable deck — the full deck."),
        ("Ritual Planner — the current month’s edition",
         "Moon dates paired with a daily five-minute practice. Your Library always serves the current month’s "
         "edition, and past editions you owned stay listed below it."),
    ]:
        story.append(Paragraph(title, S_H2))
        story.append(Paragraph(text, S_BODY))
    story.append(Paragraph("A short new-moon practice to begin", S_H1))
    story.append(Paragraph(
        "Use this tonight, on the new moon, or on any evening you are starting something new. About five minutes.", S_BODY))
    story.extend(steps([
        "Sit down, let your hands rest in your lap, and feel their weight.",
        "Breathe in for four, out for six, four times.",
        "Roll your shoulders up toward your ears, hold for a breath, then let them fall.",
        "Scan slowly from the top of your head to your toes, just noticing where you feel tight or heavy.",
        "Choose one word for how you would like the next few weeks to feel — steady, soft, open — and say it quietly to yourself.",
    ]))
    story.append(Paragraph("Welcome to the Ritual Shop. Start small, and let it grow.", S_BODY))
    build("new-moon-starter-kit.pdf", story)


def build_starter_kit_sample():
    """Two-page free sample of the kit: cover + what's inside + the short
    new-moon practice, reusing the kit's own content. No new practices."""
    story = cover_page(
        "New Moon Starter Kit — Free Sample",
        "A two-page taste of the kit: what’s inside, and the short new-moon practice to begin with.",
        "new-moon-starter-kit.jpg",
    )
    story.append(PageBreak())
    story.append(Paragraph("What’s inside the full kit", S_H1))
    story.append(Paragraph(
        "The full kit brings three complete files together — each one is also available on its own in the shop.", S_BODY))
    for title, text in [
        ("Moon Phase Release Rituals",
         "Eight printable rituals, one for each moon phase. Breath, gentle movement, and a slow body scan — about ten minutes each."),
        ("Nervous System Reset Cards",
         "Thirty two-minute grounding practices as a printable deck. Pull a card, follow the steps, and carry on."),
        ("Ritual Planner",
         "Moon dates paired with a daily five-minute practice — the current month’s edition, with a new edition each month."),
    ]:
        story.append(Paragraph(title, S_H2))
        story.append(Paragraph(text, S_BODY))
    story.append(Paragraph("A short new-moon practice to begin", S_H1))
    story.append(Paragraph(
        "Use this tonight, on the new moon, or on any evening you are starting something new. About five minutes.", S_BODY))
    story.extend(steps([
        "Sit down, let your hands rest in your lap, and feel their weight.",
        "Breathe in for four, out for six, four times.",
        "Roll your shoulders up toward your ears, hold for a breath, then let them fall.",
        "Scan slowly from the top of your head to your toes, just noticing where you feel tight or heavy.",
        "Choose one word for how you would like the next few weeks to feel — steady, soft, open — and say it quietly to yourself.",
    ]))
    story.append(Paragraph(
        "This sample is two pages from the kit. The full kit is $19 in the Ritual Shop — the three complete files, "
        "in your Library, yours to keep.", S_BODY))
    path = os.path.join(OUT, "samples", "new-moon-starter-kit-sample.pdf")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    doc = SimpleDocTemplate(
        path, pagesize=LETTER,
        leftMargin=0.9 * inch, rightMargin=0.9 * inch,
        topMargin=0.8 * inch, bottomMargin=0.9 * inch,
        title="New Moon Starter Kit — Free Sample",
        author="LunaAura",
    )
    doc.build(story, onFirstPage=cover_footer, onLaterPages=footer)
    print(f"built samples/new-moon-starter-kit-sample.pdf ({doc.page} pages)")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    build_rituals()
    build_cards()
    build_guides()
    build_planner()
    build_planner_january()
    build_starter_kit()
    build_starter_kit_sample()
    print("All Ritual Shop PDFs built.")

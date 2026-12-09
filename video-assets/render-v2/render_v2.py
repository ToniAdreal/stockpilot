"""StockPilot demo video v2 — frame-by-frame renderer (rebuild).
Rebuilds the lost v2 from surviving brand assets. Renders 1920x1080 @30fps
with PIL, pipes raw frames to ffmpeg, muxes edge-tts narration.
All outputs land directly in the project dir:
  demo-video/stockpilot-demo-v2.mp4
  video-assets/render-v2/  (this script, tts.py, audio/, stills)
"""
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ASSETS = os.path.join(BASE, "brand-assets")
KF = os.path.join(ASSETS, "keyframes")
RENDER = os.path.join(BASE, "video-assets", "render-v2")
AUDIO = os.path.join(RENDER, "audio")
OUT_MP4 = os.path.join(BASE, "demo-video", "stockpilot-demo-v2.mp4")

W, H = 1920, 1080
FPS = 30
BAND = 84  # subtitle band height at bottom
CONTENT_H = H - BAND  # 996

# Palette (brand-spec.md)
BG = (10, 11, 13)
CARD = (27, 29, 33)
BORDER = (50, 53, 61)
WHITE = (255, 255, 255)
SUB = (177, 183, 195)
MUTED = (91, 97, 110)
BLUE = (0, 0, 255)
RED = (252, 64, 31)
CHIP_BG = (50, 53, 61)
SUBTITLE = (237, 239, 242)

FONT_DIR = "/usr/share/fonts/truetype/noto"
F_REG = os.path.join(FONT_DIR, "NotoSans-Regular.ttf")
F_SB = os.path.join(FONT_DIR, "NotoSans-SemiBold.ttf")
F_B = os.path.join(FONT_DIR, "NotoSans-Bold.ttf")


def font(path, size):
    return ImageFont.truetype(path, size)


def text_size(draw, text, fnt):
    b = draw.textbbox((0, 0), text, font=fnt)
    return b[2] - b[0], b[3] - b[1]


def rrect(draw, box, radius, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def draw_chip(draw, x, y, text, fnt, bg, fg, pad_x=18, height=44):
    tw, th = text_size(draw, text, fnt)
    w = tw + pad_x * 2
    rrect(draw, [x, y, x + w, y + height], radius=4, fill=bg)
    draw.text((x + pad_x, y + (height - th) // 2 - 1), text, font=fnt, fill=fg)
    return w


def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** 3


def clamp01(t):
    return max(0.0, min(1.0, t))


def fade_in(t, t0, dur):
    return clamp01((t - t0) / dur)


def overlay(base_rgb, draw_fn, alpha):
    """Draw draw_fn onto an RGBA overlay and composite with given alpha."""
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    draw_fn(d)
    if alpha < 1.0:
        a = ov.split()[3].point(lambda p: int(p * alpha))
        ov.putalpha(a)
    return Image.alpha_composite(base_rgb.convert("RGBA"), ov).convert("RGB")


# ---------------------------------------------------------------- logos
_lockup_white = None
_lockup_top = None
_lockup_left = None


def lockup_white():
    global _lockup_white
    if _lockup_white is None:
        _lockup_white = Image.open(os.path.join(ASSETS, "logo-lockup-left-white.png")).convert("RGBA")
    return _lockup_white


def lockup_top():
    global _lockup_top
    if _lockup_top is None:
        # white wordmark variant: the plain file has a near-black wordmark,
        # invisible on the dark opening background
        _lockup_top = Image.open(os.path.join(ASSETS, "logo-lockup-top-white.png")).convert("RGBA")
    return _lockup_top


def lockup_left():
    global _lockup_left
    if _lockup_left is None:
        # white wordmark variant (see lockup_top)
        _lockup_left = Image.open(os.path.join(ASSETS, "logo-lockup-left-white.png")).convert("RGBA")
    return _lockup_left


def paste_logo(base, img, box_w, x, y, alpha=1.0):
    """Paste a logo RGBA image scaled to box_w, top-left at (x, y)."""
    iw, ih = img.size
    h = int(box_w * ih / iw)
    im = img.resize((box_w, h), Image.LANCZOS)
    if alpha < 1.0:
        a = im.split()[3].point(lambda p: int(p * alpha))
        im.putalpha(a)
    base.paste(im, (x, y), im)
    return h


# ---------------------------------------------------------------- nav
def draw_nav(draw, base, active, t, with_lockup=True):
    """Video nav: links left, white lockup top-right (per video direction)."""
    f_link = font(F_SB, 40)
    draw.text((64, 16), "Brief", font=f_link, fill=BLUE if active == "brief" else SUB)
    draw.text((220, 16), "Watchlist", font=f_link, fill=BLUE if active == "watchlist" else SUB)
    if active == "brief":
        draw.rectangle([64, 68, 160, 72], fill=BLUE)
    else:
        draw.rectangle([220, 68, 400, 72], fill=BLUE)
    draw.line([(0, 72), (W, 72)], fill=BORDER, width=1)
    if with_lockup:
        paste_logo(base, lockup_white(), 275, W - 64 - 275, 4)


def nav_base(active):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    draw_nav(d, img, active, 0)
    return img


# ---------------------------------------------------------------- query card (static part)
def draw_query_card(draw, typed_symbol, typed_price, show_note, button_press):
    x0, y0, x1, y1 = 192, 100, 1728, 384
    rrect(draw, [x0, y0, x1, y1], radius=8, fill=CARD, outline=BORDER, width=1)
    # symbol input
    rrect(draw, [224, 124, 1060, 184], radius=6, outline=BORDER, width=1)
    draw.text((248, 136), typed_symbol, font=font(F_REG, 36), fill=WHITE)
    # segmented control Live / Recorded
    rrect(draw, [1100, 124, 1496, 184], radius=6, outline=BORDER, width=1)
    rrect(draw, [1298, 124, 1496, 184], radius=6, fill=BLUE)
    draw.text((1160, 136), "Live", font=font(F_REG, 32), fill=SUB)
    draw.text((1340, 136), "Recorded", font=font(F_REG, 32), fill=WHITE)
    # market price row
    draw.text((224, 214), "Market price (USD)", font=font(F_REG, 30), fill=WHITE)
    rrect(draw, [560, 196, 1504, 256], radius=6, outline=BORDER, width=1)
    draw.text((584, 208), typed_price, font=font(F_REG, 36), fill=WHITE)
    if show_note:
        draw.text((560, 266), "Demo quote (illustrative)", font=font(F_REG, 24), fill=SUB)
    # build button
    btn_fill = (20, 20, 255) if button_press else BLUE
    rrect(draw, [224, 308, 604, 368], radius=6, fill=btn_fill)
    draw.text((300, 322), "Build research brief", font=font(F_SB, 30), fill=WHITE)


# ---------------------------------------------------------------- subtitles
def wrap_text(draw, text, fnt, max_w):
    words = text.split()
    lines, cur = [], ""
    for w_ in words:
        trial = (cur + " " + w_).strip()
        tw, _ = text_size(draw, trial, fnt)
        if tw <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w_
    if cur:
        lines.append(cur)
    return lines


def draw_subtitle(img, text):
    if not text:
        return img
    d = ImageDraw.Draw(img)
    fnt = font(F_REG, 28)
    lines = wrap_text(d, text, fnt, 1560)
    line_h = 36
    total = len(lines) * line_h
    y = CONTENT_H + (BAND - total) // 2
    for ln in lines:
        tw, _ = text_size(d, ln, fnt)
        d.text(((W - tw) // 2, y), ln, font=fnt, fill=SUBTITLE)
        y += line_h
    return img

# ---------------------------------------------------------------- Layout B (brief)
def draw_layout_b(base_img, supply_s, mult_s, nav_s, premium_red, alert_chip_alpha,
                  border_progress, card_alpha=1.0):
    """Draw the Layout B brief cards onto base_img; returns a new RGB image."""
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    # left summary card
    rrect(d, [192, 408, 1100, 968], radius=8, fill=CARD, outline=BORDER, width=1)
    d.text((224, 436), "ANTc", font=font(F_SB, 44), fill=WHITE)
    # recorded chip on its own line below the title: the alert chip occupies
    # the title row's right side, so an inline chip would be overlapped
    draw_chip(d, 224, 486, "Recorded demo data (snapshot, not live)",
              font(F_REG, 22), CHIP_BG, SUB, pad_x=14, height=36)
    if alert_chip_alpha > 0:
        chip = "Deviation alert: +10.00% vs NAV"
        fnt = font(F_SB, 24)
        tw, _ = text_size(d, chip, fnt)
        w = tw + 36
        x = 1068 - w
        cov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        cd = ImageDraw.Draw(cov)
        rrect(cd, [x, 438, x + w, 482], radius=4, fill=RED)
        cd.text((x + 18, 447), chip, font=fnt, fill=WHITE)
        if alert_chip_alpha < 1.0:
            al = cov.split()[3].point(lambda p: int(p * alert_chip_alpha))
            cov.putalpha(al)
        ov = Image.alpha_composite(ov, cov)
        d = ImageDraw.Draw(ov)
    # premium row
    d.text((224, 540), "Premium vs NAV", font=font(F_REG, 32), fill=WHITE)
    pv = "+10.00%"
    fnt = font(F_SB, 36)
    tw, _ = text_size(d, pv, fnt)
    d.text((1068 - tw, 536), pv, font=fnt, fill=RED if premium_red else WHITE)
    d.line([(224, 592), (1068, 592)], fill=BORDER, width=1)
    # risk flags
    d.text((224, 612), "Risk flags", font=font(F_SB, 36), fill=WHITE)
    rows = ["Premium above alert threshold", "Single NAV source",
            "Recorded snapshot, not live"]
    y = 660
    for i, r in enumerate(rows):
        d.text((224, y), r, font=font(F_REG, 28), fill=WHITE)
        if i < 2:
            d.line([(224, y + 36), (1068, y + 36)], fill=BORDER, width=1)
        y += 40
    d.text((224, 788), "Sources", font=font(F_SB, 36), fill=WHITE)
    y = 836
    for i, r in enumerate(["Chainlink NAV reference", "Base on-chain supply"]):
        d.text((224, y), r, font=font(F_REG, 28), fill=WHITE)
        if i == 0:
            d.line([(224, y + 36), (1068, y + 36)], fill=BORDER, width=1)
        y += 40
    # right metrics card
    rrect(d, [1124, 408, 1728, 968], radius=8, fill=CARD, outline=BORDER, width=1)
    metrics = [("Total supply", supply_s), ("Multiplier", mult_s),
               ("NAV per token", nav_s)]
    y = 440
    for i, (label, val) in enumerate(metrics):
        d.text((1156, y), label, font=font(F_REG, 30), fill=WHITE)
        d.text((1156, y + 38), val, font=font(F_SB, 64), fill=WHITE)
        if i < 2:
            d.line([(1156, y + 140), (1696, y + 140)], fill=BORDER, width=1)
        y += 160
    # red left border on left card (alert)
    if border_progress > 0:
        bh = int(560 * border_progress)
        d.rectangle([192, 408, 196, 408 + bh], fill=RED)
    if card_alpha < 1.0:
        al = ov.split()[3].point(lambda p: int(p * card_alpha))
        ov.putalpha(al)
    return Image.alpha_composite(base_img.convert("RGBA"), ov).convert("RGB")


def count_up(t, t0, t1, target, fmt):
    if t <= t0:
        v = 0.0
    elif t >= t1:
        v = target
    else:
        v = target * ease_out((t - t0) / (t1 - t0))
    return fmt(v)


# ---------------------------------------------------------------- scenes
def frame_s1(t):
    img = Image.new("RGB", (W, H), BG)
    a = fade_in(t, 0.0, 1.2)
    sc = 0.96 + 0.04 * ease_out(t / 1.2)
    w = int(620 * sc)
    im = lockup_top().resize((w, int(w * 1443 / 2309)), Image.LANCZOS)
    if a < 1.0:
        al = im.split()[3].point(lambda p: int(p * a))
        im.putalpha(al)
    img.paste(im, ((W - w) // 2, 300), im)
    if t > 0.8:
        a2 = fade_in(t, 0.8, 0.8)
        d = ImageDraw.Draw(img)
        txt = "Sourced research briefs for tokenized stocks."
        fnt = font(F_REG, 36)
        tw, _ = text_size(d, txt, fnt)
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        od.text(((W - tw) // 2, 740), txt, font=fnt, fill=SUB)
        al = ov.split()[3].point(lambda p: int(p * a2))
        ov.putalpha(al)
        img = Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB")
    return img


def frame_s2(t):
    img = Image.new("RGB", (W, H), BG)
    lines = [
        ("Tokenized stocks trade around the clock.", WHITE, 0.35),
        ("But a token is not always one share,", SUB, 3.2),
        ("and market quotes can drift away from", SUB, 6.0),
        ("the reference value unnoticed.", SUB, 7.6),
    ]
    d = ImageDraw.Draw(img)
    y = 380
    for txt, col, t0 in lines:
        a = fade_in(t, t0, 0.6)
        if a <= 0:
            y += 80
            continue
        fnt = font(F_SB, 48)
        tw, _ = text_size(d, txt, fnt)
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        od.text(((W - tw) // 2, y), txt, font=fnt, fill=col)
        al = ov.split()[3].point(lambda p: int(p * a))
        ov.putalpha(al)
        img = Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB")
        d = ImageDraw.Draw(img)
        y += 80
    return img


def _typewriter(full, t, t0, step):
    n = int((t - t0) / step) + 1 if t >= t0 else 0
    return full[:max(0, min(len(full), n))]


def frame_s3(t):
    img = nav_base("brief")
    d = ImageDraw.Draw(img)
    sym = _typewriter("ANTc", t, 0.6, 0.4)
    price = _typewriter("127.69", t, 3.0, 0.25)
    note = fade_in(t, 4.6, 0.6) > 0
    press = 15.3 <= t <= 15.9
    draw_query_card(d, sym, price, note, press)
    return img


def frame_s4(t):
    img = nav_base("brief")
    d = ImageDraw.Draw(img)
    draw_query_card(d, "ANTc", "127.69", True, False)
    card_a = fade_in(t, 0.0, 0.7)
    supply = count_up(t, 1.5, 5.0, 13451.21, lambda v: f"{v:,.2f}")
    mult = count_up(t, 5.5, 7.5, 1.0, lambda v: f"{v:.4f}")
    nav = count_up(t, 8.0, 11.0, 116.09, lambda v: f"${v:,.2f}")
    img = draw_layout_b(img, supply, mult, nav, False, 0.0, 0.0, card_alpha=card_a)
    return img


def frame_s5(t):
    img = nav_base("brief")
    d = ImageDraw.Draw(img)
    draw_query_card(d, "ANTc", "127.69", True, False)
    prem_red = t >= 5.0
    chip_a = fade_in(t, 5.0, 0.6)
    border_p = clamp01((t - 4.5) / 0.7)
    img = draw_layout_b(img, "13,451.21", "1.0000", "$116.09", prem_red, chip_a,
                      border_p, card_alpha=1.0)
    return img


def frame_s6(t):
    img = nav_base("watchlist")
    d = ImageDraw.Draw(img)
    card_a = fade_in(t, 0.0, 0.7)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    rrect(od, [120, 150, 1800, 640], radius=8, fill=CARD, outline=BORDER, width=1)
    od.text((168, 186), "Watchlist", font=font(F_SB, 64), fill=WHITE)
    od.line([(168, 280), (1752, 280)], fill=BORDER, width=1)
    # ANTc row
    od.text((168, 330), "ANTc", font=font(F_SB, 56), fill=WHITE)
    nav_txt = "NAV $116.09"
    fnt = font(F_SB, 56)
    tw, _ = text_size(od, nav_txt, fnt)
    od.text((900 - tw // 2, 330), nav_txt, font=fnt, fill=WHITE)
    draw_chip(od, 1752 - 380, 330, "+10.00% deviation", font(F_SB, 32), RED, WHITE,
              pad_x=22, height=64)
    od.line([(168, 440), (1752, 440)], fill=BORDER, width=1)
    # SANc row
    od.text((168, 490), "SANc", font=font(F_SB, 56), fill=WHITE)
    san_txt = "NAV unavailable"
    tw, _ = text_size(od, san_txt, fnt)
    od.text((900 - tw // 2, 490), san_txt, font=fnt, fill=SUB)
    draw_chip(od, 1752 - 260, 490, "3 risk flags", font(F_SB, 32), CHIP_BG, WHITE,
              pad_x=22, height=64)
    if card_a < 1.0:
        al = ov.split()[3].point(lambda p: int(p * card_a))
        ov.putalpha(al)
    img = Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB")
    return img


def frame_s7(t):
    img = Image.new("RGB", (W, H), BG)
    a = fade_in(t, 0.0, 1.2)
    w = 880
    im = lockup_left().resize((w, int(w * 960 / 4130)), Image.LANCZOS)
    if a < 1.0:
        al = im.split()[3].point(lambda p: int(p * a))
        im.putalpha(al)
    img.paste(im, ((W - w) // 2, 330), im)
    d = ImageDraw.Draw(img)
    for txt, y, t0 in [("toniadreal.github.io/stockpilot", 600, 1.2),
                       ("github.com/ToniAdreal/stockpilot", 680, 1.2)]:
        a2 = fade_in(t, t0, 0.8)
        if a2 <= 0:
            continue
        fnt = font(F_REG, 40)
        tw, _ = text_size(d, txt, fnt)
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        od.text(((W - tw) // 2, y), txt, font=fnt, fill=SUB)
        al = ov.split()[3].point(lambda p: int(p * a2))
        ov.putalpha(al)
        img = Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB")
        d = ImageDraw.Draw(img)
    a3 = fade_in(t, 2.2, 0.8)
    if a3 > 0:
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        label = "Built on Base"
        fnt = font(F_REG, 40)
        tw, _ = text_size(od, label, fnt)
        total = 24 + 16 + tw
        x0 = (W - total) // 2
        od.rectangle([x0, 800, x0 + 24, 824], fill=BLUE)
        od.text((x0 + 40, 790), label, font=fnt, fill=WHITE)
        al = ov.split()[3].point(lambda p: int(p * a3))
        ov.putalpha(al)
        img = Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB")
    return img


SCENES = [
    ("s1", frame_s1, "Meet StockPilot — a read-only research agent for tokenized stocks on Base."),
    ("s2", frame_s2, "Tokenized stocks trade around the clock — but a token is not always one share."),
    ("s3", frame_s3, "Give StockPilot a symbol — for example ANTc. It reads the public Tokenized Stocks API."),
    ("s4", frame_s4, "One click builds the brief. Total supply, multiplier, NAV per token — every figure sourced."),
    ("s5", frame_s5, "This demo quote sits 10% above NAV — past the 5% threshold, so the deviation alert fires."),
    ("s6", frame_s6, "Pin tokens to the watchlist. ANTc carries its alert; SANc has no published NAV yet."),
    ("s7", frame_s7, "StockPilot. Sourced research briefs for tokenized stocks."),
]

# ---------------------------------------------------------------- main
def audio_duration(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def build_timeline():
    """Scene start times; each scene = audio + 0.7s (0.35 lead + 0.35 tail)."""
    starts, durs = [], []
    t = 0.0
    for name, _, _ in SCENES:
        dur = audio_duration(os.path.join(AUDIO, f"{name}.mp3")) + 0.7
        starts.append(t)
        durs.append(dur)
        t += dur
    return starts, durs, t


def render_frames(starts, durs, total):
    """Pipe raw RGB frames to ffmpeg (video-only mp4, written to project dir)."""
    tmp_video = os.path.join(RENDER, "video_only.mp4")
    cmd = ["ffmpeg", "-y", "-v", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-",
           "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p",
           "-preset", "medium", "-crf", "20", "-r", str(FPS), tmp_video]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    n_frames = int(round(total * FPS))
    for i in range(n_frames):
        t_global = i / FPS
        # find scene
        si = len(SCENES) - 1
        for j, (s, d) in enumerate(zip(starts, durs)):
            if t_global < s + d:
                si = j
                break
        name, fn, sub = SCENES[si]
        t_local = t_global - starts[si]
        img = fn(t_local)
        img = draw_subtitle(img, sub)
        try:
            proc.stdin.write(img.tobytes())
        except BrokenPipeError:
            print("ffmpeg pipe broke at frame", i)
            proc.wait()
            sys.exit(1)
        if i % 300 == 0:
            print(f"frame {i}/{n_frames} ({t_global:.1f}s) scene {name}")
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        print("ffmpeg video encode failed rc=", rc)
        sys.exit(1)
    print("video-only written:", tmp_video, os.path.getsize(tmp_video), "bytes")
    return tmp_video


def build_audio(starts):
    """Mix scene mp3s at their delays (audio starts 0.35s into each scene)."""
    inputs = []
    filters = []
    for i, (name, _, _) in enumerate(SCENES):
        inputs += ["-i", os.path.join(AUDIO, f"{name}.mp3")]
        delay_ms = int(round((starts[i] + 0.35) * 1000))
        filters.append(f"[{i}:a]adelay={delay_ms}|{delay_ms}[a{i}]")
    filt = ";".join(filters) + ";" + "".join(f"[a{i}]" for i in range(len(SCENES)))
    filt += f"amix=inputs={len(SCENES)}:normalize=0[aout]"
    out = os.path.join(RENDER, "audio_full.m4a")
    cmd = ["ffmpeg", "-y", "-v", "error"] + inputs + [
        "-filter_complex", filt, "-map", "[aout]",
        "-c:a", "aac", "-b:a", "160k", out]
    subprocess.run(cmd, check=True)
    print("audio written:", out, os.path.getsize(out), "bytes")
    return out


def mux(video_only, audio_full):
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", video_only, "-i", audio_full,
           "-c", "copy", "-shortest", OUT_MP4]
    subprocess.run(cmd, check=True)
    print("final mp4:", OUT_MP4, os.path.getsize(OUT_MP4), "bytes")


def extract_stills():
    """Extract 6 stills from the final encode into render-v2/stills/."""
    import json
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", OUT_MP4], capture_output=True, text=True, check=True)
    total = float(probe.stdout.strip())
    starts, durs, _ = build_timeline()
    points = []
    for i, (s, d) in enumerate(zip(starts, durs)):
        points.append((f"v2-0{i+1}-" + SCENES[i][0], s + d * 0.55))
    still_dir = os.path.join(RENDER, "stills")
    os.makedirs(still_dir, exist_ok=True)
    for name, ts in points:
        out = os.path.join(still_dir, f"{name}.png")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{ts:.2f}",
                        "-i", OUT_MP4, "-frames:v", "1", out], check=True)
        print("still:", out)
    return still_dir


def main():
    starts, durs, total = build_timeline()
    print("timeline total: %.2fs" % total)
    for (name, _, _), s, d in zip(SCENES, starts, durs):
        print(f"  {name}: start {s:.2f}s dur {d:.2f}s")
    assert 75 <= total <= 90, f"total {total:.1f}s outside 75-90s spec"
    video_only = render_frames(starts, durs, total)
    audio_full = build_audio(starts)
    mux(video_only, audio_full)
    extract_stills()
    print("DONE")


if __name__ == "__main__":
    main()

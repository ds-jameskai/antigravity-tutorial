#!/usr/bin/env python3
"""
Build a multi-layer Live2D-style Hangyodon puppet rig from the user's front-facing
reference image (`media_1796807234431_25695f22.jpg`), exporting aligned 840x940 RGBA
layers into `assets/rig/` plus `assets/hangyodon.png` and `assets/rig/preview_sheet.png`.
"""

from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

SRC_IMG = Path(
    "/Users/james.kai/.gemini/antigravity/brain/ad0c01a7-0ece-4264-94ed-25507d9da6ec/.user_uploaded/media_1796807234431_25695f22.jpg"
)
BASE_DIR = Path("/Users/james.kai/Downloads/Antigravity教學")
ASSETS_DIR = BASE_DIR / "assets"
RIG_DIR = ASSETS_DIR / "rig"

# Canvas padding offset: 798x900 -> 840x940
OFF_X = 21
OFF_Y = 20
CANVAS_W = 840
CANVAS_H = 940

# Measured palette
TURQ = (131, 206, 211)       # #83CED3 body fill
OUTLINE = (35, 24, 23)       # #231817 dark brown outline (~11px thick)
LIP_PINK = (243, 181, 209)   # #F3B5D1 lips
MOUTH_IN = (107, 29, 51)     # #6B1D33 deep mouth interior
TONGUE_PINK = (234, 106, 136) # #EA6A88 cute tongue
BLUSH_PINK = (255, 145, 178) # soft cheek blush


def extract_clean_cutout(im_rgb: Image.Image) -> tuple[Image.Image, np.ndarray, np.ndarray]:
    """Floodfill background checkerboard + corner badges and clean edges."""
    arr = np.array(im_rgb).astype(np.int16)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    sat = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
    lum = (r + g + b) / 3.0

    # Neutral light checkerboard pixels
    is_bg_cand = (sat < 26) & (lum > 175)
    # Mask out bottom-left Lens icon circle and bottom-right "560" badge
    is_bg_cand[765:, :102] = True
    is_bg_cand[835:, 720:] = True

    bg = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if is_bg_cand[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg_cand[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((x, y))

    # Also seed from bottom-left Lens icon & bottom-right badge
    for sx, sy in [(45, 845), (765, 875)]:
        if not bg[sy, sx]:
            bg[sy, sx] = True
            q.append((sx, sy))

    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not bg[ny, nx] and is_bg_cand[ny, nx]:
                bg[ny, nx] = True
                q.append((nx, ny))

    # Remove small gray anti-alias halo pixels touching bg (neutral and bright enough not to be outline)
    halo = np.zeros_like(bg)
    dark_outline = (r < 95) & (g < 85) & (b < 85)
    for _ in range(2):
        padded = np.pad(bg, 1, mode="constant", constant_values=True)
        adj = (
            padded[:-2, 1:-1] | padded[2:, 1:-1] | padded[1:-1, :-2] | padded[1:-1, 2:]
        )
        # Neutral bright/mid gray transition pixels right next to background
        fade = adj & (~bg) & (~dark_outline) & (sat < 22) & (lum > 125)
        bg |= fade

    # Smooth alpha mask (keep interior crisp, soften outermost 1px edge)
    fg = (~bg).astype(np.uint8) * 255
    alpha_img = Image.fromarray(fg, mode="L")
    # Mild anti-aliasing on outer rim only
    eroded = alpha_img.filter(ImageFilter.MinFilter(3))
    blurred = alpha_img.filter(ImageFilter.GaussianBlur(0.65))
    alpha_arr = np.maximum(np.array(eroded), np.where(fg > 0, np.array(blurred), 0)).astype(np.uint8)

    # Clean edge color slightly: pixels at partial alpha shouldn't carry white halo
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = arr.astype(np.uint8)
    rgba[:, :, 3] = alpha_arr
    return Image.fromarray(rgba, mode="RGBA"), bg, fg > 0


def find_eye_masks(rgb_arr: np.ndarray) -> tuple[dict, dict]:
    """Locate exact sclera white mask and enclosed pupil mask for left & right eyes."""
    r, g, b = rgb_arr[:, :, 0], rgb_arr[:, :, 1], rgb_arr[:, :, 2]
    white = (r > 220) & (g > 220) & (b > 220)

    def analyze_box(x0, y0, x1, y1):
        sub_w = white[y0:y1, x0:x1]
        h, w = sub_w.shape
        vis = np.zeros_like(sub_w)
        best = []
        for y in range(h):
            for x in range(w):
                if sub_w[y, x] and not vis[y, x]:
                    q = deque([(x, y)])
                    vis[y, x] = True
                    pts = []
                    while q:
                        px, py = q.popleft()
                        pts.append((px, py))
                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                            nx, ny = px + dx, py + dy
                            if 0 <= nx < w and 0 <= ny < h and not vis[ny, nx] and sub_w[ny, nx]:
                                vis[ny, nx] = True
                                q.append((nx, ny))
                    if len(pts) > len(best):
                        best = pts
        wmask = np.zeros((h, w), dtype=bool)
        for px, py in best:
            wmask[py, px] = True

        # Interior holes = pupil + its anti-alias ring
        ext = np.zeros_like(wmask)
        q = deque()
        for x in range(w):
            for y in (0, h - 1):
                if not wmask[y, x] and not ext[y, x]:
                    ext[y, x] = True
                    q.append((x, y))
        for y in range(h):
            for x in (0, w - 1):
                if not wmask[y, x] and not ext[y, x]:
                    ext[y, x] = True
                    q.append((x, y))
        while q:
            px, py = q.popleft()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = px + dx, py + dy
                if 0 <= nx < w and 0 <= ny < h and not wmask[ny, nx] and not ext[ny, nx]:
                    ext[ny, nx] = True
                    q.append((nx, ny))

        pupil_local = (~wmask) & (~ext)
        full_sclera = np.zeros(rgb_arr.shape[:2], dtype=bool)
        full_sclera[y0:y1, x0:x1] = wmask | pupil_local

        full_pupil = np.zeros(rgb_arr.shape[:2], dtype=bool)
        full_pupil[y0:y1, x0:x1] = pupil_local

        sy, sx = np.where(full_sclera)
        py, px = np.where(full_pupil)
        return {
            "sclera_mask": full_sclera,
            "pupil_mask": full_pupil,
            "bbox": (int(sx.min()), int(sy.min()), int(sx.max()), int(sy.max())),
            "pupil_center": (float(px.mean()), float(py.mean())),
        }

    left = analyze_box(220, 235, 445, 455)
    right = analyze_box(450, 225, 710, 470)
    return left, right


def separate_hand_and_body(cutout: Image.Image) -> tuple[Image.Image, Image.Image]:
    """
    Cleanly separate the waving left hand from the torso/head on the 798x900 cutout,
    returning (body_no_hand_src, hand_src) before canvas padding.
    """
    rgba = np.array(cutout).copy()
    h, w, _ = rgba.shape
    r, g, b, a = rgba[:, :, 0], rgba[:, :, 1], rgba[:, :, 2], rgba[:, :, 3]

    # Connected interior cyan of waving hand (seed inside palm at x=140, y=520)
    cyan = (a > 128) & (r > 90) & (r < 180) & (g > 170) & (g < 240) & (b > 175) & (b < 245)
    hand_cyan = np.zeros((h, w), dtype=bool)
    q = deque([(140, 520)])
    hand_cyan[520, 140] = True
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < 260 and 420 <= ny < 635 and not hand_cyan[ny, nx] and cyan[ny, nx]:
                hand_cyan[ny, nx] = True
                q.append((nx, ny))

    # Pink lip, torso cyan, and blue ear exclusions so hand outline dilation stays strictly on the hand
    pink_lips = (r.astype(int) > 165) & ((r.astype(int) - g.astype(int)) > 12)
    ear_blue = (b.astype(int) - r.astype(int)) > 45
    body_cyan = cyan & (~hand_cyan)

    # Dilate hand_cyan outward by 19px, stopping cleanly before pink_lips, body_cyan, and blue ear
    hand_mask = hand_cyan.copy()
    cur = hand_cyan.copy()
    for _ in range(19):
        p = np.pad(cur, 1, mode="constant", constant_values=False)
        nbr = (
            p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] |
            p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
        )
        add = nbr & (~cur) & (a > 0) & (~pink_lips) & (~body_cyan) & (~ear_blue)
        add[:444, :] = False
        cur = cur | add
        hand_mask = cur

    hand_mask[:, 244:] = False

    # Hand RGBA layer
    hand_rgba = np.zeros_like(rgba)
    hand_rgba[hand_mask] = rgba[hand_mask]
    hand_img = Image.fromarray(hand_rgba, mode="RGBA")

    # Tuck a clean turquoise wrist tab strictly inside the palm-to-shoulder bridge (never sticking below palm)
    cap = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dc = ImageDraw.Draw(cap)
    dc.ellipse((214, 514, 256, 566), fill=(*TURQ, 255))
    # Gentle thumb outline arc on upper-right palm
    dc.arc([196, 474, 244, 534], start=300, end=65, fill=(*OUTLINE, 255), width=11)
    hand_img = Image.alpha_composite(cap, hand_img)

    # Erase hand_mask cleanly from body (preserving ear/cheek above y=456 and interior torso/lips)
    body_rgba = rgba.copy()
    erase = hand_mask.copy()
    keep_torso = np.zeros_like(erase)
    keep_torso[:, 206:] = body_cyan[:, 206:] | pink_lips[:, 206:]
    keep_torso[:454, :] = True
    erase[keep_torso] = False
    body_rgba[erase] = (0, 0, 0, 0)
    body_img = Image.fromarray(body_rgba, mode="RGBA")

    # Smoothly complete the hidden left cheek -> shoulder -> torso -> foot-arch curve behind the hand
    patch = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dp = ImageDraw.Draw(patch)
    dp.polygon(
        [(186, 444), (255, 444), (255, 642), (176, 642), (188, 558), (195, 505)],
        fill=(*TURQ, 255),
    )
    # 11px dark outline continuing smoothly from cheek (186,444) -> neck -> waist -> foot arch (178,632)
    dp.line([(186, 444), (196, 488), (192, 540), (186, 588), (178, 632)], fill=(*OUTLINE, 255), width=11, joint="curve")
    body_final = Image.alpha_composite(patch, body_img)
    return body_final, hand_img


def to_canvas(im: Image.Image) -> Image.Image:
    out = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    out.paste(im, (OFF_X, OFF_Y), im)
    return out


def pad_mask(mask: np.ndarray) -> np.ndarray:
    out = np.zeros((CANVAS_H, CANVAS_W), dtype=bool)
    out[OFF_Y : OFF_Y + mask.shape[0], OFF_X : OFF_X + mask.shape[1]] = mask
    return out


def build_eye_layers(left_eye: dict, right_eye: dict) -> dict[str, Image.Image]:
    """Generate aligned pupils, eyes_half, eyes_closed, and eyes_happy layers on 840x940."""
    # Expand sclera slightly by 1px to ensure zero white sliver when blinked
    def build_eyelid(mode: str) -> Image.Image:
        img = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
        mask_img = Image.new("L", (CANVAS_W, CANVAS_H), 0)
        m_arr = np.zeros((CANVAS_H, CANVAS_W), dtype=np.uint8)
        for eye in (left_eye, right_eye):
            pm = pad_mask(eye["sclera_mask"])
            m_arr[pm] = 255
        mask_img = Image.fromarray(m_arr, mode="L").filter(ImageFilter.MaxFilter(3))
        m_full = np.array(mask_img) > 128

        # Build eyelid fill
        fill = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
        df = ImageDraw.Draw(fill)

        for idx, eye in enumerate((left_eye, right_eye)):
            x0, y0, x1, y1 = eye["bbox"]
            x0 += OFF_X; x1 += OFF_X; y0 += OFF_Y; y1 += OFF_Y
            ew = x1 - x0
            eh = y1 - y0

            if mode == "half":
                # Cover top 56% of eye white
                cut_y = int(y0 + eh * 0.56)
                lid = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
                dl = ImageDraw.Draw(lid)
                dl.rectangle([x0 - 8, y0 - 8, x1 + 8, cut_y], fill=(*TURQ, 255))
                # Soft curved lid rim
                dl.arc([x0 - 12, cut_y - 26, x1 + 12, cut_y + 18], start=10, end=170, fill=(*OUTLINE, 255), width=11)
                # Clip lid to sclera mask
                lid_arr = np.array(lid)
                pm_eye = np.array(Image.fromarray((pad_mask(eye["sclera_mask"]).astype(np.uint8) * 255)).filter(ImageFilter.MaxFilter(3))) > 128
                lid_arr[~pm_eye] = (0, 0, 0, 0)
                fill = Image.alpha_composite(fill, Image.fromarray(lid_arr, mode="RGBA"))
            elif mode == "closed":
                # Fill entire eye white with turquoise
                pm_eye = np.array(Image.fromarray((pad_mask(eye["sclera_mask"]).astype(np.uint8) * 255)).filter(ImageFilter.MaxFilter(3))) > 128
                f_arr = np.array(fill)
                f_arr[pm_eye] = (*TURQ, 255)
                fill = Image.fromarray(f_arr, mode="RGBA")
                df = ImageDraw.Draw(fill)
                # Relaxed gentle downward arc in lower-mid eye
                cy = int(y0 + eh * 0.58)
                df.arc([x0 + 10, cy - 34, x1 - 10, cy + 20], start=12, end=168, fill=(*OUTLINE, 255), width=11)
            elif mode == "happy":
                pm_eye = np.array(Image.fromarray((pad_mask(eye["sclera_mask"]).astype(np.uint8) * 255)).filter(ImageFilter.MaxFilter(3))) > 128
                f_arr = np.array(fill)
                f_arr[pm_eye] = (*TURQ, 255)
                fill = Image.fromarray(f_arr, mode="RGBA")
                df = ImageDraw.Draw(fill)
                # Cheerful upward ^ / ◠ smile eye arc
                cy = int(y0 + eh * 0.60)
                df.arc([x0 + 16, cy - 42, x1 - 16, cy + 42], start=198, end=342, fill=(*OUTLINE, 255), width=12)
                # Rosy blush oval cleanly inside lower eye/cheek zone (away from lips & eye rim)
                bx0 = x0 + 14 if idx == 0 else x0 + 58
                by0 = y0 + int(eh * 0.68)
                df.ellipse([bx0, by0, bx0 + 68, by0 + 28], fill=(*BLUSH_PINK, 135))

        return fill

    return {
        "eyes_half": build_eyelid("half"),
        "eyes_closed": build_eyelid("closed"),
        "eyes_happy": build_eyelid("happy"),
    }


def build_mouth_layers() -> dict[str, Image.Image]:
    """
    Build mouth_1 (small), mouth_2 (medium + tongue), mouth_3 (wide + tongue)
    aligned on 840x940 RGBA, covering original closed lips cleanly without hitting eyes or belly scales.
    """
    cx = 458
    layers = {}

    specs = {
        # (lip_w, top_y, bot_y, open_h, has_tongue)
        "mouth_1": (396, 502, 578, 22, False),
        "mouth_2": (404, 496, 594, 42, True),
        "mouth_3": (412, 490, 608, 60, True),
    }

    for name, (mw, top_y, bot_y, open_h, has_tongue) in specs.items():
        S = 2
        hi = Image.new("RGBA", (CANVAS_W * S, CANVAS_H * S), (0, 0, 0, 0))
        d = ImageDraw.Draw(hi)

        # Sloped turquoise backing polygon covering 100% of original lip dark outline
        # Left lip outline top is at ~491 padded -> start at 482; right lip outline top is at ~518 -> start at 502
        # Left-most edge 226 (tucked cleanly under hand wrist); right-most edge 674 (stops cleanly before right cheek outline)
        patch_bot = max(596, min(612, bot_y + 10))
        poly = [
            (226 * S, 483 * S),
            (465 * S, 483 * S),
            (674 * S, 514 * S),
            (674 * S, patch_bot * S),
            (226 * S, patch_bot * S),
        ]
        d.polygon(poly, fill=(*TURQ, 255))

        lx0 = (cx - mw // 2) * S
        rx1 = (cx + mw // 2) * S
        ty = top_y * S
        by = bot_y * S
        cy = (ty + by) // 2

        d.ellipse([lx0, ty, rx1, by], fill=(*LIP_PINK, 255), outline=(*OUTLINE, 255), width=11 * S)

        in_x0 = (cx - mw * 0.38) * S
        in_x1 = (cx + mw * 0.38) * S
        in_ty = cy - (open_h * S) // 2
        in_by = cy + (open_h * S) // 2
        d.ellipse([in_x0, in_ty, in_x1, in_by], fill=(*MOUTH_IN, 255))

        if has_tongue:
            t_layer = Image.new("RGBA", (CANVAS_W * S, CANVAS_H * S), (0, 0, 0, 0))
            dt = ImageDraw.Draw(t_layer)
            dt.ellipse(
                [(cx - 96) * S, (cy - 2) * S, (cx + 96) * S, (cy + open_h * 0.92) * S],
                fill=(255, 132, 165, 255),
            )
            mask = Image.new("L", (CANVAS_W * S, CANVAS_H * S), 0)
            dm = ImageDraw.Draw(mask)
            dm.ellipse([in_x0 + 2, in_ty + 2, in_x1 - 2, in_by - 2], fill=255)
            t_clipped = Image.new("RGBA", (CANVAS_W * S, CANVAS_H * S), (0, 0, 0, 0))
            t_clipped.paste(t_layer, (0, 0), mask)
            hi = Image.alpha_composite(hi, t_clipped)
            d = ImageDraw.Draw(hi)

        d.ellipse([in_x0, in_ty, in_x1, in_by], outline=(*OUTLINE, 255), width=8 * S)

        layers[name] = hi.resize((CANVAS_W, CANVAS_H), Image.Resampling.LANCZOS)

    return layers


def make_preview_sheet(layers: dict[str, Image.Image], out_path: Path) -> None:
    """Render 3x2 preview grid verifying Idle, Blink, Talk1..3, Hand Wave, Happy Celebrate."""
    cell_w, cell_h = 380, 440
    cols, rows = 3, 2
    sheet = Image.new("RGB", (cols * cell_w, rows * cell_h), (235, 250, 249))
    draw = ImageDraw.Draw(sheet)

    def compose(pupil_dx=0, pupil_dy=0, eye_layer=None, mouth_layer=None, hand_deg=0.0):
        comp = layers["body"].copy()
        if eye_layer is None:
            p = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
            p.paste(layers["pupils"], (pupil_dx, pupil_dy), layers["pupils"])
            comp = Image.alpha_composite(comp, p)
        else:
            comp = Image.alpha_composite(comp, layers[eye_layer])
        if mouth_layer is not None:
            comp = Image.alpha_composite(comp, layers[mouth_layer])
        # Rotate hand around pivot (242, 568) in 840x940 space
        hand = layers["hand_wave"]
        if abs(hand_deg) > 0.1:
            hand = hand.rotate(hand_deg, resample=Image.Resampling.BICUBIC, center=(242, 568))
        comp = Image.alpha_composite(comp, hand)
        return comp

    states = [
        ("1. Idle (Original)", compose()),
        ("2. Blink Closed", compose(eye_layer="eyes_closed")),
        ("3. Talk 1 (Small)", compose(mouth_layer="mouth_1")),
        ("4. Talk 2 + Gaze", compose(pupil_dx=6, pupil_dy=-3, mouth_layer="mouth_2")),
        ("5. Talk 3 + Wave +10°", compose(mouth_layer="mouth_3", hand_deg=10.0)),
        ("6. Celebrate Happy", compose(eye_layer="eyes_happy", mouth_layer="mouth_2", hand_deg=-8.0)),
    ]

    for idx, (label, comp) in enumerate(states):
        c = idx % cols
        r = idx // cols
        x0, y0 = c * cell_w, r * cell_h
        # Draw subtle card box
        draw.rectangle([x0 + 8, y0 + 8, x0 + cell_w - 8, y0 + cell_h - 8], fill=(255, 255, 255), outline=(184, 236, 233), width=2)
        thumb = comp.resize((330, int(330 * CANVAS_H / CANVAS_W)), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x0 + 25, y0 + 42), thumb)
        draw.text((x0 + 20, y0 + 16), label, fill=(29, 111, 107))

    sheet.save(out_path)


def main():
    RIG_DIR.mkdir(parents=True, exist_ok=True)
    im_rgb = Image.open(SRC_IMG).convert("RGB")
    cutout_src, _, _ = extract_clean_cutout(im_rgb)

    # Full clean cutout (hand + pupils intact) -> assets/hangyodon.png
    full_canvas = to_canvas(cutout_src)
    full_canvas.save(ASSETS_DIR / "hangyodon.png")

    rgb_arr = np.array(im_rgb)
    left_eye, right_eye = find_eye_masks(rgb_arr)

    # Separate hand & torso on source resolution
    body_src, hand_src = separate_hand_and_body(cutout_src)
    body_arr = np.array(body_src)

    # Build pupils layer from original cutout & erase pupils from body_src
    pupil_union = left_eye["pupil_mask"] | right_eye["pupil_mask"]
    pupils_src_arr = np.zeros_like(body_arr)
    src_rgba = np.array(cutout_src)
    pupils_src_arr[pupil_union] = src_rgba[pupil_union]
    pupils_layer = to_canvas(Image.fromarray(pupils_src_arr, mode="RGBA"))

    # Dilate pupil erasure by 1px inside sclera to remove dark pupil anti-alias fringe, fill white
    p_erase = np.array(Image.fromarray((pupil_union.astype(np.uint8) * 255)).filter(ImageFilter.MaxFilter(3))) > 128
    p_erase &= (left_eye["sclera_mask"] | right_eye["sclera_mask"])
    body_arr[p_erase] = (255, 255, 255, 255)
    body_layer = to_canvas(Image.fromarray(body_arr, mode="RGBA"))
    hand_layer = to_canvas(hand_src)

    eye_layers = build_eye_layers(left_eye, right_eye)
    mouth_layers = build_mouth_layers()

    all_layers = {
        "body": body_layer,
        "hand_wave": hand_layer,
        "pupils": pupils_layer,
        **eye_layers,
        **mouth_layers,
    }

    for name, img in all_layers.items():
        img.save(RIG_DIR / f"{name}.png")

    preview_path = RIG_DIR / "preview_sheet.png"
    make_preview_sheet(all_layers, preview_path)
    print(f"Exported {len(all_layers)} rig layers to {RIG_DIR} and preview to {preview_path}")


if __name__ == "__main__":
    main()

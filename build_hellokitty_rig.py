#!/usr/bin/env python3
"""
Build a multi-layer Live2D-style Hello Kitty puppet rig from the user's front-facing
reference image (`media_1796825286256_d23d23fc.jpg`), exporting aligned 840x940 RGBA
layers into `assets/kitty_rig/` plus `assets/kitty_rig/preview_sheet.png`.
"""

from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC_IMG = Path(
    "/Users/james.kai/.gemini/antigravity/brain/ad0c01a7-0ece-4264-94ed-25507d9da6ec/.user_uploaded/media_1796825286256_d23d23fc.jpg"
)
BASE_DIR = Path("/Users/james.kai/Downloads/Antigravity教學")
RIG_DIR = BASE_DIR / "assets" / "kitty_rig"

CANVAS_W = 840
CANVAS_H = 940

OUTLINE_RGB = (10, 8, 8)
BLUSH_PINK = (255, 138, 173)


def flood_exterior_bg(arr_rgb: np.ndarray) -> np.ndarray:
    """Floodfill exterior light-gray/white background starting from image edges."""
    h, w, _ = arr_rgb.shape
    a = arr_rgb.astype(np.int16)
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
    sat = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
    lum = (r + g + b) / 3.0

    is_light = (sat < 30) & (lum > 195)
    bg = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if is_light[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_light[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not bg[ny, nx] and is_light[ny, nx]:
                bg[ny, nx] = True
                q.append((nx, ny))

    dark_outline = (r < 90) & (g < 90) & (b < 90)
    for _ in range(2):
        padded = np.pad(bg, 1, mode="constant", constant_values=True)
        adj = padded[:-2, 1:-1] | padded[2:, 1:-1] | padded[1:-1, :-2] | padded[1:-1, 2:]
        fade = adj & (~bg) & (~dark_outline) & (sat < 26) & (lum > 115)
        bg |= fade

    return bg


def connected_components(mask: np.ndarray, min_area: int = 50):
    h, w = mask.shape
    vis = np.zeros_like(mask)
    comps = []
    for y in range(h):
        for x in range(w):
            if mask[y, x] and not vis[y, x]:
                q = deque([(x, y)])
                vis[y, x] = True
                pts = []
                while q:
                    px, py = q.popleft()
                    pts.append((px, py))
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nx, ny = px + dx, py + dy
                        if 0 <= nx < w and 0 <= ny < h and not vis[ny, nx] and mask[ny, nx]:
                            vis[ny, nx] = True
                            q.append((nx, ny))
                if len(pts) >= min_area:
                    arr_pts = np.array(pts)
                    comps.append({
                        "pts": arr_pts,
                        "area": len(pts),
                        "bbox": (
                            int(arr_pts[:, 0].min()),
                            int(arr_pts[:, 1].min()),
                            int(arr_pts[:, 0].max()),
                            int(arr_pts[:, 1].max()),
                        ),
                        "cx": float(arr_pts[:, 0].mean()),
                        "cy": float(arr_pts[:, 1].mean()),
                    })
    comps.sort(key=lambda c: c["area"], reverse=True)
    return comps


def make_eye_layers(base_rgba: Image.Image, left_eye: dict, right_eye: dict):
    """Create crisp eye blink & happy overlays matching exact sampled face color."""
    arr = np.array(base_rgba)
    lx0, ly0, lx1, ly1 = left_eye["bbox"]
    rx0, ry0, rx1, ry1 = right_eye["bbox"]
    lcx, lcy = left_eye["cx"], left_eye["cy"]
    rcx, rcy = right_eye["cx"], right_eye["cy"]

    # Sample exact face fur RGB right beside the eyes so cover patches are 100% invisible
    light_face = (arr[:, :, 3] > 200) & (arr[:, :, 0] > 220) & (arr[:, :, 1] > 220) & (arr[:, :, 2] > 220)
    med = np.median(arr[light_face][:, :3], axis=0)
    face_rgba = (int(round(med[0])), int(round(med[1])), int(round(med[2])), 255)

    def cover_box(draw: ImageDraw.ImageDraw, x0, y0, x1, y1, top_only=False):
        pad = 5
        if top_only:
            mid_y = int((y0 + y1) / 2 + 4)
            draw.rectangle([x0 - pad, y0 - pad, x1 + pad, mid_y], fill=face_rgba)
        else:
            draw.ellipse([x0 - pad, y0 - pad, x1 + pad, y1 + pad], fill=face_rgba)

    # 1. Half-closed blink
    half = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    d_half = ImageDraw.Draw(half)
    cover_box(d_half, lx0, ly0, lx1, ly1, top_only=True)
    cover_box(d_half, rx0, ry0, rx1, ry1, top_only=True)
    for (x0, y0, x1, y1, cx, cy) in [
        (lx0, ly0, lx1, ly1, lcx, lcy),
        (rx0, ry0, rx1, ry1, rcx, rcy),
    ]:
        lid_y = int((y0 + y1) / 2 + 2)
        d_half.arc([x0 - 8, lid_y - 10, x1 + 8, lid_y + 12], start=10, end=170, fill=OUTLINE_RGB + (255,), width=9)

    # 2. Fully closed blink
    closed = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    d_closed = ImageDraw.Draw(closed)
    cover_box(d_closed, lx0, ly0, lx1, ly1)
    cover_box(d_closed, rx0, ry0, rx1, ry1)
    for (x0, y0, x1, y1, cx, cy) in [
        (lx0, ly0, lx1, ly1, lcx, lcy),
        (rx0, ry0, rx1, ry1, rcx, rcy),
    ]:
        d_closed.arc([x0 - 9, cy - 12, x1 + 9, cy + 16], start=12, end=168, fill=OUTLINE_RGB + (255,), width=9)

    # 3. Happy curved eyes (^ ^)
    happy = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    d_happy = ImageDraw.Draw(happy)
    cover_box(d_happy, lx0, ly0, lx1, ly1)
    cover_box(d_happy, rx0, ry0, rx1, ry1)
    for (x0, y0, x1, y1, cx, cy) in [
        (lx0, ly0, lx1, ly1, lcx, lcy),
        (rx0, ry0, rx1, ry1, rcx, rcy),
    ]:
        d_happy.arc([x0 - 9, cy - 16, x1 + 9, cy + 20], start=192, end=348, fill=OUTLINE_RGB + (255,), width=10)

    # 4. Soft rosy cheek blush
    blush = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    d_blush = ImageDraw.Draw(blush)
    d_blush.ellipse([int(lcx - 28), int(ly1 + 8), int(lcx + 36), int(ly1 + 38)], fill=BLUSH_PINK + (168,))
    d_blush.ellipse([int(rcx - 36), int(ry1 + 8), int(rcx + 28), int(ry1 + 38)], fill=BLUSH_PINK + (168,))
    blush = blush.filter(ImageFilter.GaussianBlur(7))

    return half, closed, happy, blush


def separate_waving_arm(canvas_rgba: Image.Image, light_mask: np.ndarray):
    """
    Separate Hello Kitty's raised right waving arm cleanly at the dress shoulder seam
    so there are zero double-outline ghost edges or missing seam holes when waving.
    """
    arr = np.array(canvas_rgba)
    white_comps = connected_components(light_mask, min_area=500)

    hand_comp = None
    cuff_comp = None
    head_comp = white_comps[0]
    for c in white_comps[1:]:
        x0, y0, x1, y1 = c["bbox"]
        if x0 > 590 and 450 <= y0 <= 520:
            hand_comp = c
        elif 540 <= x0 <= 600 and 500 <= y0 <= 560:
            cuff_comp = c

    assert hand_comp is not None and cuff_comp is not None, "Could not locate waving arm components!"

    arm_int = np.zeros((CANVAS_H, CANVAS_W), dtype=bool)
    for comp in (hand_comp, cuff_comp):
        arm_int[comp["pts"][:, 1], comp["pts"][:, 0]] = True

    head_int = np.zeros((CANVAS_H, CANVAS_W), dtype=bool)
    head_int[head_comp["pts"][:, 1], head_comp["pts"][:, 0]] = True

    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    dress_pink = (r > 180) & (g < 95) & (b > 70) & (np.arange(CANVAS_H)[:, None] > 480)

    yy, xx = np.mgrid[0:CANVAS_H, 0:CANVAS_W]

    # Tight dilation for hand_wave layer (just grabs arm outline cleanly)
    arm_img = Image.fromarray(arm_int.astype(np.uint8) * 255, mode="L")
    arm_dil_hand = np.array(arm_img.filter(ImageFilter.MaxFilter(27))) > 0
    # Slightly wider sweep for body removal so no faint arm fringe remains on body.png
    arm_dil_erase = np.array(arm_img.filter(ImageFilter.MaxFilter(37))) > 0

    # Strict protection of head interior + 11px cheek outline (head_dil), and dress + 10px dress border (dress_dil)
    head_dil = np.array(Image.fromarray(head_int.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(25))) > 0
    dress_dil = np.array(Image.fromarray(dress_pink.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(21))) > 0

    # Body keeps everything EXCEPT pixels that belong exclusively to the arm outside head/dress contours
    erase_from_body = arm_dil_erase & (~head_dil) & (~dress_dil) & (xx >= 555) & (yy >= 445)
    body_arr = arr.copy()
    body_arr[erase_from_body] = (0, 0, 0, 0)

    # Remove any isolated detached speck left on the right side by body erasure
    body_fg = body_arr[:, :, 3] > 20
    b_comps = connected_components(body_fg, min_area=1)
    if len(b_comps) > 1:
        main_pts = b_comps[0]["pts"]
        keep = np.zeros_like(body_fg)
        keep[main_pts[:, 1], main_pts[:, 0]] = True
        body_arr[~keep] = (0, 0, 0, 0)

    body_rgba = Image.fromarray(body_arr, mode="RGBA")
    # Paint clean cheek contour behind the raised paw so downward waving never shows a notch
    light_face = (arr[:, :, 3] > 200) & (r > 220) & (g > 220) & (b > 220)
    med = np.median(arr[light_face][:, :3], axis=0)
    face_col = (int(round(med[0])), int(round(med[1])), int(round(med[2])), 255)
    cheek_patch = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    dc = ImageDraw.Draw(cheek_patch)
    dc.polygon([(552, 520), (610, 474), (624, 486), (582, 538)], fill=face_col)
    dc.line([(622, 485), (602, 512), (580, 533), (558, 540)], fill=OUTLINE_RGB + (255,), width=11, joint="curve")
    # Keep patch inside head-cheek area only (do not overwrite dress pink or left pixels)
    patch_arr = np.array(cheek_patch)
    patch_mask = (patch_arr[:, :, 3] > 0) & (~dress_pink) & (yy <= 548) & (body_arr[:, :, 3] < 220)
    body_arr[patch_mask] = patch_arr[patch_mask]
    body_rgba = Image.fromarray(body_arr, mode="RGBA")

    # Hand wave takes the arm interior + outline, trimmed neatly where it meets head_int/dress_pink
    hand_mask = arm_dil_hand & (a > 0) & (~head_int) & (~dress_pink) & (xx >= 546) & (yy >= 452)
    # Trim top-left pixels inside head's inner cheek outline so rotating doesn't clip across cheek white
    head_inner_pad = np.array(Image.fromarray(head_int.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9))) > 0
    hand_mask &= ~head_inner_pad
    hand_arr = np.zeros_like(arr)
    hand_arr[hand_mask] = arr[hand_mask]
    hand_rgba = Image.fromarray(hand_arr, mode="RGBA")

    return body_rgba, hand_rgba


def make_preview_sheet(body: Image.Image, hand: Image.Image, half: Image.Image, closed: Image.Image, happy: Image.Image, blush: Image.Image) -> Image.Image:
    cell_w, cell_h = 340, 380
    cols, rows = 3, 2
    sheet = Image.new("RGBA", (cell_w * cols, cell_h * rows), (255, 245, 247, 255))

    def compose(overlays, angle=0.0, bg_color=(255, 245, 247, 255), include_hand=True):
        frame = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
        frame.alpha_composite(body)
        if include_hand:
            if angle != 0.0:
                pivot = (int(CANVAS_W * 0.675), int(CANVAS_H * 0.635))
                rot_hand = hand.rotate(angle, resample=Image.Resampling.BICUBIC, center=pivot)
                frame.alpha_composite(rot_hand)
            else:
                frame.alpha_composite(hand)
        for ov in overlays:
            frame.alpha_composite(ov)
        bg = Image.new("RGBA", (cell_w, cell_h), bg_color)
        thumb = frame.resize((300, 336), Image.Resampling.LANCZOS)
        bg.alpha_composite(thumb, (20, 26))
        return bg

    variants = [
        ("1. Idle (Dark BG check)", [], 0.0, (30, 41, 59, 255), True),
        ("2. Body Only (Seam check)", [], 0.0, (255, 245, 247, 255), False),
        ("3. Half Blink", [half], 0.0, (255, 245, 247, 255), True),
        ("4. Eyes Closed", [closed], 0.0, (255, 245, 247, 255), True),
        ("5. Happy + Blush", [happy, blush], 4.5, (255, 245, 247, 255), True),
        ("6. Wave Up (-5 deg)", [blush], -5.0, (255, 245, 247, 255), True),
    ]

    draw = ImageDraw.Draw(sheet)
    for idx, (label, ovs, ang, bgc, inc_h) in enumerate(variants):
        c_idx = idx % cols
        r_idx = idx // cols
        x0, y0 = c_idx * cell_w, r_idx * cell_h
        tile = compose(ovs, ang, bgc, inc_h)
        sheet.alpha_composite(tile, (x0, y0))
        draw.text((x0 + 14, y0 + 8), label, fill=(255, 255, 255, 255) if bgc[0] < 80 else (30, 41, 59, 255))

    return sheet


def main():
    RIG_DIR.mkdir(parents=True, exist_ok=True)
    im = Image.open(SRC_IMG).convert("RGB")

    scale = min(796 / im.width, 896 / im.height)
    nw, nh = round(im.width * scale), round(im.height * scale)
    off_x, off_y = (CANVAS_W - nw) // 2, (CANVAS_H - nh) // 2
    im_s = im.resize((nw, nh), Image.Resampling.LANCZOS)
    arr_s = np.array(im_s)

    bg_local = flood_exterior_bg(arr_s)
    fg_u8 = (~bg_local).astype(np.uint8) * 255
    alpha_img = Image.fromarray(fg_u8, mode="L")
    eroded = alpha_img.filter(ImageFilter.MinFilter(3))
    blurred = alpha_img.filter(ImageFilter.GaussianBlur(0.6))
    alpha_clean = np.maximum(np.array(eroded), np.where(fg_u8 > 0, np.array(blurred), 0)).astype(np.uint8)

    rgba_local = np.zeros((nh, nw, 4), dtype=np.uint8)
    rgba_local[:, :, :3] = arr_s
    rgba_local[:, :, 3] = alpha_clean

    canvas = Image.new("RGBA", (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    canvas.paste(Image.fromarray(rgba_local, mode="RGBA"), (off_x, off_y))

    c_arr = np.array(canvas)
    dark_mask = (c_arr[:, :, 3] > 180) & (c_arr[:, :, 0] < 60) & (c_arr[:, :, 1] < 60) & (c_arr[:, :, 2] < 60)
    light_mask = (c_arr[:, :, 3] > 200) & (c_arr[:, :, 0] > 215) & (c_arr[:, :, 1] > 215) & (c_arr[:, :, 2] > 215)

    dark_comps = connected_components(dark_mask, min_area=400)
    eye_cands = [c for c in dark_comps if 320 <= c["cy"] <= 430 and c["area"] < 4000 and (c["cx"] < 360 or c["cx"] > 480)]
    eye_cands.sort(key=lambda c: c["cx"])
    assert len(eye_cands) == 2, f"Expected 2 eyes, got {len(eye_cands)}"
    left_eye, right_eye = eye_cands[0], eye_cands[1]

    half, closed, happy, blush = make_eye_layers(canvas, left_eye, right_eye)
    body_rgba, hand_rgba = separate_waving_arm(canvas, light_mask)

    body_rgba.save(RIG_DIR / "body.png")
    hand_rgba.save(RIG_DIR / "hand_wave.png")
    half.save(RIG_DIR / "eyes_half.png")
    closed.save(RIG_DIR / "eyes_closed.png")
    happy.save(RIG_DIR / "eyes_happy.png")
    blush.save(RIG_DIR / "blush.png")

    preview = make_preview_sheet(body_rgba, hand_rgba, half, closed, happy, blush)
    preview.save(RIG_DIR / "preview_sheet.png")
    print("Refined Hello Kitty rig layers saved.")


if __name__ == "__main__":
    main()

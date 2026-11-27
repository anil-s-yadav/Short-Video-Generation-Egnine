import os
import glob
import shutil
from collections import deque
from PIL import Image, ImageFilter

RAW_BACKUP = ".remotion-tmp/gas-geyser-raw-props"
SRC_DIR = "public/gas-geyser"
os.makedirs(RAW_BACKUP, exist_ok=True)


def rgb_dist_white(r, g, b):
    return ((255 - r) ** 2 + (255 - g) ** 2 + (255 - b) ** 2) ** 0.5


def flood_bg_mask(im, seeds, is_bg_fn, edge_stop_thresh=None):
    w, h = im.size
    pix = im.load()
    visited = [[False] * h for _ in range(w)]
    q = deque()

    for x, y in seeds:
        if 0 <= x < w and 0 <= y < h and not visited[x][y]:
            r, g, b = pix[x, y][:3]
            if is_bg_fn(r, g, b, x, y):
                visited[x][y] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        pr, pg, pb = pix[x, y][:3]
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[nx][ny]:
                nr, ng, nb = pix[nx, ny][:3]
                if not is_bg_fn(nr, ng, nb, nx, ny):
                    continue
                if edge_stop_thresh is not None:
                    diff = abs(nr - pr) + abs(ng - pg) + abs(nb - pb)
                    if diff > edge_stop_thresh:
                        continue
                visited[nx][ny] = True
                q.append((nx, ny))
    return visited


def apply_mask_with_dehalo(im, bg_mask, feather_radius=1.0, bg_ref=(252, 252, 252)):
    w, h = im.size
    rgba = im.convert("RGBA")
    # Build binary foreground alpha (255=fg, 0=bg)
    alpha_img = Image.new("L", (w, h), 255)
    apix = alpha_img.load()
    for y in range(h):
        for x in range(w):
            if bg_mask[x][y]:
                apix[x, y] = 0

    # Slight inward erosion of 0.5px + smooth feather for clean AA edge without white halo
    if feather_radius > 0:
        alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=feather_radius))
        apix = alpha_img.load()
        for y in range(h):
            for x in range(w):
                a = apix[x, y]
                if a < 110:
                    apix[x, y] = 0
                elif a < 235:
                    apix[x, y] = int(((a - 110) / 125.0) * 255)
                else:
                    apix[x, y] = 255

    # Decontaminate edge pixels slightly toward darker matte to kill any white fringe
    rpix = rgba.load()
    br, bg_c, bb = bg_ref
    for y in range(h):
        for x in range(w):
            a = apix[x, y]
            if a == 0:
                rpix[x, y] = (0, 0, 0, 0)
            elif a < 255:
                r, g, b, _ = rpix[x, y]
                af = max(0.25, a / 255.0)
                # Subtle un-mix against bright background
                nr = int(max(0, min(255, (r - (1 - af) * br) / af)))
                ng = int(max(0, min(255, (g - (1 - af) * bg_c) / af)))
                nb = int(max(0, min(255, (b - (1 - af) * bb) / af)))
                rpix[x, y] = (nr, ng, nb, a)
            else:
                r, g, b, _ = rpix[x, y]
                rpix[x, y] = (r, g, b, 255)
    return rgba


def remove_corner_watermark(rgba, rel_x0=0.84, rel_y0=0.88):
    # Remove detached Gemini sparkle / 'AI' watermark fragments in bottom-right corner
    w, h = rgba.size
    pix = rgba.load()
    x0 = int(w * rel_x0)
    y0 = int(h * rel_y0)
    # Also check if connected or tiny component
    seen = set()
    for y in range(y0, h):
        for x in range(x0, w):
            if pix[x, y][3] > 0 and (x, y) not in seen:
                # Flood fill non-transparent component within whole image up to limit
                comp = []
                q = deque([(x, y)])
                seen.add((x, y))
                touches_outside = False
                while q:
                    cx, cy = q.popleft()
                    comp.append((cx, cy))
                    if len(comp) > 2800:
                        touches_outside = True
                        break
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and pix[nx, ny][3] > 0:
                            seen.add((nx, ny))
                            q.append((nx, ny))
                if not touches_outside:
                    for cx, cy in comp:
                        pix[cx, cy] = (0, 0, 0, 0)


def process_prop(name):
    path = os.path.join(SRC_DIR, name)
    backup_path = os.path.join(RAW_BACKUP, name)
    if not os.path.exists(backup_path):
        shutil.copy2(path, backup_path)
    else:
        shutil.copy2(backup_path, path)

    im = Image.open(path).convert("RGB")
    w, h = im.size

    if name == "prop-gas-geyser.png":
        # Tight white distance so light-grey casing edge stays crisp!
        seeds = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
        mask = flood_bg_mask(im, seeds, lambda r, g, b, x, y: rgb_dist_white(r, g, b) < 16 and (max(r, g, b) - min(r, g, b)) < 10)
        rgba = apply_mask_with_dehalo(im, mask, feather_radius=0.8, bg_ref=(254, 254, 254))
        remove_corner_watermark(rgba, 0.85, 0.90)

    elif name in ("prop-blood-cell.png", "prop-lungs-3d.png"):
        seeds = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
        mask = flood_bg_mask(im, seeds, lambda r, g, b, x, y: (r > 234 and g > 232 and b > 232) and (max(r, g, b) - min(r, g, b)) < 16)
        rgba = apply_mask_with_dehalo(im, mask, feather_radius=1.0, bg_ref=(253, 253, 253))
        remove_corner_watermark(rgba, 0.72, 0.80)

    elif name == "prop-lpg-cylinder.png":
        seeds = (
            [(x, 0) for x in range(w)]
            + [(x, h - 1) for x in range(w)]
            + [(0, y) for y in range(h)]
            + [(w - 1, y) for y in range(h)]
        )
        # Stronger neutral removal around floor shadow under base rim (y > int(h * 0.89))
        mask = flood_bg_mask(
            im,
            seeds,
            lambda r, g, b, x, y: (
                ((r > 220 and g > 220 and b > 220) and (max(r, g, b) - min(r, g, b)) < 18)
                or (y > int(h * 0.89) and (r > 165 and g > 165 and b > 165) and (r - b) < 22 and (max(r, g, b) - min(r, g, b)) < 20)
            ),
        )
        # Also remove inner gaps inside top valve handle!
        mask2 = flood_bg_mask(
            im,
            [(int(w * 0.38), int(h * 0.18)), (int(w * 0.62), int(h * 0.18))],
            lambda r, g, b, x, y: (r > 225 and g > 225 and b > 225) and (max(r, g, b) - min(r, g, b)) < 16,
        )
        for y in range(h):
            for x in range(w):
                if mask2[x][y]:
                    mask[x][y] = True
        rgba = apply_mask_with_dehalo(im, mask, feather_radius=1.0, bg_ref=(245, 245, 245))
        remove_corner_watermark(rgba, 0.72, 0.82)

    elif name == "prop-brain-3d.png":
        # Remove light radial background + isolated floor shadow below brainstem (y > int(h*0.76))
        seeds = [(x, 0) for x in range(w)] + [(x, h - 1) for x in range(w)] + [(0, y) for y in range(h)] + [(w - 1, y) for y in range(h)]
        mask = flood_bg_mask(im, seeds, lambda r, g, b, x, y: ((r > 212 and g > 210 and b > 208) and (max(r, g, b) - min(r, g, b)) < 14) or (y > int(h * 0.76) and r > 185 and (max(r, g, b) - min(r, g, b)) < 16))
        rgba = apply_mask_with_dehalo(im, mask, feather_radius=1.0, bg_ref=(238, 238, 236))
        remove_corner_watermark(rgba, 0.70, 0.80)

    elif name == "prop-person-dizzy.png":
        # Seed top, left, right, plus exact enclosed white arm-gap at x=686..705, y=1120..1360
        seeds = (
            [(x, 0) for x in range(w)]
            + [(0, y) for y in range(int(h * 0.88))]
            + [(w - 1, y) for y in range(int(h * 0.94))]
            + [(688, 1140), (692, 1250), (696, 1345), (245, 535), (w - 6, h - 6)]
        )
        mask = flood_bg_mask(
            im,
            seeds,
            lambda r, g, b, x, y: (r > 224 and g > 224 and b > 224) and (max(r, g, b) - min(r, g, b)) < 16,
        )
        # Clear any stray bottom-right background/watermark below hem (x>635, y>1215) or dark watermark gem
        for y in range(1215, h):
            for x in range(635, w):
                r, g, b = im.getpixel((x, y))[:3]
                if r > 175 and (max(r, g, b) - min(r, g, b)) < 18:
                    mask[x][y] = True
        rgba = apply_mask_with_dehalo(im, mask, feather_radius=1.0, bg_ref=(252, 252, 252))
        remove_corner_watermark(rgba, 0.72, 0.86)

    elif name == "prop-doctor.png":
        # 1. Clean upper wall/curtain removal (y <= 690): include darker curtain fold (lum > 180)
        upper_limit = 695
        seeds = (
            [(x, 0) for x in range(w)]
            + [(0, y) for y in range(upper_limit)]
            + [(w - 1, y) for y in range(upper_limit)]
            + [(640, y) for y in range(0, 420, 20)]
        )
        mask = flood_bg_mask(
            im,
            seeds,
            lambda r, g, b, x, y: y <= upper_limit and ((r + g + b) / 3.0 > 182) and (max(r, g, b) - min(r, g, b)) < 18,
        )
        # 2. Below shoulders (y >= upper_limit): smooth anatomical outer coat curve so coat stays 100% solid
        #    while left wall and right sunlit curtain are stripped cleanly without jagged staircases
        for y in range(upper_limit, h):
            # Left wall tapers cleanly out as arm drops
            left_wall_x = max(6, int(205 - (y - upper_limit) * 0.56))
            for x in range(0, left_wall_x):
                r, g, b = im.getpixel((x, y))[:3]
                if (r + g + b) / 3.0 > 195:
                    mask[x][y] = True
            # Right curtain edge: shoulder curves from x=555 (y=695) -> x=648 (y=830) -> x=675 (y=1376)
            if y < 835:
                right_coat_x = int(555 + (y - upper_limit) * (648 - 555) / (835 - upper_limit))
            else:
                right_coat_x = int(648 + (y - 835) * (678 - 648) / (h - 835))
            for x in range(right_coat_x, w):
                mask[x][y] = True

        rgba = apply_mask_with_dehalo(im, mask, feather_radius=1.0, bg_ref=(232, 232, 230))
        remove_corner_watermark(rgba, 0.72, 0.86)

    # Smart crop vertically/horizontally to tight bounding box? No, keep original framing OR tight trim?
    # Keeping padded bbox makes object positioning predictable! Let's save clean transparent PNG.
    bbox = rgba.getbbox()
    if bbox:
        # Leave clean bottom intact for person-dizzy and doctor, pad gently around floating props
        rgba.save(path, "PNG")
        print(f"Processed cutout: {name} bbox={bbox}")


names = [
    "prop-gas-geyser.png",
    "prop-lpg-cylinder.png",
    "prop-person-dizzy.png",
    "prop-lungs-3d.png",
    "prop-blood-cell.png",
    "prop-brain-3d.png",
    "prop-doctor.png",
]
only_refine = {"prop-person-dizzy.png"}
for n in names:
    if n in only_refine:
        process_prop(n)

# Build visual verification composite over dark navy/crimson grid so we can inspect cutouts directly!
cols = 4
cell_w, cell_h = 360, 640
sheet = Image.new("RGB", (cell_w * cols, cell_h * 2), (16, 24, 39))
for idx, n in enumerate(names):
    p = Image.open(os.path.join(SRC_DIR, n)).convert("RGBA").resize((cell_w, cell_h), Image.LANCZOS)
    cx = (idx % cols) * cell_w
    cy = (idx // cols) * cell_h
    sheet.paste(p, (cx, cy), p)
sheet.save(".remotion-tmp/props_cutout_check.png")
print("Saved visual verification sheet: .remotion-tmp/props_cutout_check.png")

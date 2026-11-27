import os
import shutil
from collections import deque
from PIL import Image, ImageFilter

RAW_BACKUP = ".remotion-tmp/winter-raw-props"
SRC_DIR = "public/winter-morning-walk"
os.makedirs(RAW_BACKUP, exist_ok=True)
os.makedirs(".remotion-tmp/winter-inspect", exist_ok=True)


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
    alpha_img = Image.new("L", (w, h), 255)
    apix = alpha_img.load()
    for y in range(h):
        for x in range(w):
            if bg_mask[x][y]:
                apix[x, y] = 0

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
                nr = int(max(0, min(255, (r - (1 - af) * br) / af)))
                ng = int(max(0, min(255, (g - (1 - af) * bg_c) / af)))
                nb = int(max(0, min(255, (b - (1 - af) * bb) / af)))
                rpix[x, y] = (nr, ng, nb, a)
            else:
                r, g, b, _ = rpix[x, y]
                rpix[x, y] = (r, g, b, 255)
    return rgba


def remove_corner_watermark(rgba, rel_x0=0.78, rel_y0=0.86):
    w, h = rgba.size
    pix = rgba.load()
    x0 = int(w * rel_x0)
    y0 = int(h * rel_y0)
    seen = set()
    for y in range(y0, h):
        for x in range(x0, w):
            if pix[x, y][3] > 0 and (x, y) not in seen:
                comp = []
                q = deque([(x, y)])
                seen.add((x, y))
                too_large = False
                while q:
                    cx, cy = q.popleft()
                    comp.append((cx, cy))
                    if len(comp) > 3200:
                        too_large = True
                        break
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and pix[nx, ny][3] > 0:
                            seen.add((nx, ny))
                            q.append((nx, ny))
                if not too_large:
                    for cx, cy in comp:
                        pix[cx, cy] = (0, 0, 0, 0)


def edge_seeds(w, h):
    return (
        [(x, 0) for x in range(w)]
        + [(x, h - 1) for x in range(w)]
        + [(0, y) for y in range(h)]
        + [(w - 1, y) for y in range(h)]
    )


def backup_and_open(src_name):
    path = os.path.join(SRC_DIR, src_name)
    backup_path = os.path.join(RAW_BACKUP, src_name)
    if not os.path.exists(backup_path):
        shutil.copy2(path, backup_path)
    else:
        shutil.copy2(backup_path, path)
    return path, Image.open(path).convert("RGB")


def save_cropped(rgba, out_name):
    bbox = rgba.getbbox()
    if bbox:
        pad = 8
        w, h = rgba.size
        crop_box = (
            max(0, bbox[0] - pad),
            max(0, bbox[1] - pad),
            min(w, bbox[2] + pad),
            min(h, bbox[3] + pad),
        )
        rgba = rgba.crop(crop_box)
    out_path = os.path.join(SRC_DIR, out_name)
    rgba.save(out_path, "PNG")
    print(f"Saved cutout: {out_name} -> {rgba.size}")


# 1. Standard white-studio cutouts
STANDARD_WHITE = [
    "prop-bloodstream-3d.png",
    "prop-heart-3d.png",
    "prop-lungs-alveoli.png",
    "prop-aqi-phone.png",
]
for name in STANDARD_WHITE:
    _, im = backup_and_open(name)
    w, h = im.size
    mask = flood_bg_mask(
        im,
        edge_seeds(w, h),
        lambda r, g, b, x, y: (r > 224 and g > 224 and b > 224) and (max(r, g, b) - min(r, g, b)) < 18,
    )
    rgba = apply_mask_with_dehalo(im, mask, feather_radius=0.9, bg_ref=(250, 250, 250))
    remove_corner_watermark(rgba, 0.72, 0.82)
    save_cropped(rgba, name)

# 2. Lungs inner gaps between trachea & lobes (seed around neck/bronchi white voids if needed)
lungs_path = os.path.join(SRC_DIR, "prop-lungs-alveoli.png")

# 3. Cloth mask (white background + inner white inside top & bottom ear loops!)
_, mask_im = backup_and_open("Cloth_face_mask_studio_photograph_dac98b95.png")
mw, mh = mask_im.size
m_seeds = edge_seeds(mw, mh) + [(mw // 2, int(mh * 0.13)), (mw // 2, int(mh * 0.87))]
m_mask = flood_bg_mask(
    mask_im,
    m_seeds,
    lambda r, g, b, x, y: (r > 222 and g > 222 and b > 222) and (max(r, g, b) - min(r, g, b)) < 18,
)
m_rgba = apply_mask_with_dehalo(mask_im, m_mask, feather_radius=0.9, bg_ref=(254, 254, 254))
remove_corner_watermark(m_rgba, 0.72, 0.82)
save_cropped(m_rgba, "cutout-cloth-mask.png")

# 4. Silver pressure cooker lid (tight white key so brushed silver stays solid!)
_, lid_im = backup_and_open("Silver_pressure_cooker_lid_d95e0fcf.png")
lw, lh = lid_im.size
l_mask = flood_bg_mask(
    lid_im,
    edge_seeds(lw, lh),
    lambda r, g, b, x, y: (r > 240 and g > 240 and b > 240) and (max(r, g, b) - min(r, g, b)) < 10,
)
l_rgba = apply_mask_with_dehalo(lid_im, l_mask, feather_radius=0.7, bg_ref=(254, 254, 254))
remove_corner_watermark(l_rgba, 0.72, 0.82)
save_cropped(l_rgba, "cutout-cooker-lid.png")

# 5. Cigarette (tight white key + preserve soft smoke wisps by lowering opacity smoothly above ash)
_, cig_im = backup_and_open("Cigarette_burning_with_ash_tip_40f6b6df.png")
cw, ch = cig_im.size
c_mask = flood_bg_mask(
    cig_im,
    edge_seeds(cw, ch),
    lambda r, g, b, x, y: (r > 242 and g > 242 and b > 242) and (max(r, g, b) - min(r, g, b)) < 10,
)
c_rgba = apply_mask_with_dehalo(cig_im, c_mask, feather_radius=0.8, bg_ref=(254, 254, 254))
remove_corner_watermark(c_rgba, 0.75, 0.85)
save_cropped(c_rgba, "cutout-cigarette.png")

# 6. Senior couple (light neutral studio grey ~238,238,238)
senior_src = [f for f in os.listdir(SRC_DIR) if f.startswith("Senior_couple_standing_together")][0]
_, sen_im = backup_and_open(senior_src)
sw, sh = sen_im.size
s_seeds = [(x, 0) for x in range(sw)] + [(0, y) for y in range(int(sh * 0.7))] + [(sw - 1, y) for y in range(int(sh * 0.7))]
s_mask = flood_bg_mask(
    sen_im,
    s_seeds,
    lambda r, g, b, x, y: (r > 218 and g > 218 and b > 218) and (max(r, g, b) - min(r, g, b)) < 14,
)
s_rgba = apply_mask_with_dehalo(sen_im, s_mask, feather_radius=1.0, bg_ref=(238, 238, 238))
remove_corner_watermark(s_rgba, 0.75, 0.85)
save_cropped(s_rgba, "cutout-senior-couple.png")

# 7. PM2.5 Particle: Crop away black letterbox bars + flood-remove white box around dark soot particle!
_, pm_im = backup_and_open("prop-pm25-particle.png")
pw, ph = pm_im.size
# Detect white square region rows
white_rows = [y for y in range(ph) if sum(1 for x in range(0, pw, 16) if pm_im.getpixel((x, y))[0] > 235) > (pw // 16) * 0.5]
y_top = min(white_rows) + 4 if white_rows else int(ph * 0.25)
y_bot = max(white_rows) - 4 if white_rows else int(ph * 0.75)
pm_crop = pm_im.crop((0, y_top, pw, y_bot))
cpw, cph = pm_crop.size
pm_mask = flood_bg_mask(
    pm_crop,
    edge_seeds(cpw, cph),
    lambda r, g, b, x, y: (r > 215 and g > 215 and b > 215) and (max(r, g, b) - min(r, g, b)) < 18,
)
pm_rgba = apply_mask_with_dehalo(pm_crop, pm_mask, feather_radius=0.9, bg_ref=(252, 252, 252))
save_cropped(pm_rgba, "prop-pm25-particle.png")

# Build contact sheet of processed transparent cutouts over dark navy background
cutouts = [
    "prop-bloodstream-3d.png",
    "prop-heart-3d.png",
    "prop-lungs-alveoli.png",
    "prop-aqi-phone.png",
    "prop-pm25-particle.png",
    "prop-n95-mask.png",
    "cutout-cloth-mask.png",
    "cutout-cooker-lid.png",
    "cutout-cigarette.png",
    "cutout-senior-couple.png",
]
cols = 5
cw, ch = 320, 420
sheet = Image.new("RGB", (cols * cw, 2 * ch), (15, 23, 42))
for i, n in enumerate(cutouts):
    im = Image.open(os.path.join(SRC_DIR, n)).convert("RGBA")
    im.thumbnail((cw - 24, ch - 24), Image.LANCZOS)
    x0 = (i % cols) * cw + (cw - im.width) // 2
    y0 = (i // cols) * ch + (ch - im.height) // 2
    sheet.paste(im, (x0, y0), im)
sheet.save(".remotion-tmp/winter-inspect/cutouts_check.jpg", quality=92)
print("Saved cutouts_check.jpg")

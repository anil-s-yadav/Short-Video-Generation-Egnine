import os
import glob
import subprocess
from collections import deque
from PIL import Image, ImageFilter

SRC_DIR = "public/electric-wire"
CUTOUTS_DIR = os.path.join(SRC_DIR, "cutouts")
CLIPS_DIR = os.path.join(SRC_DIR, "clips")
FFMPEG = os.path.join("node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe")

os.makedirs(CUTOUTS_DIR, exist_ok=True)
os.makedirs(CLIPS_DIR, exist_ok=True)
os.makedirs(".remotion-tmp", exist_ok=True)

CHAR_MAP = {
    "Man_standing_in_curious_pose_704d7977_2K.png": "man-curious.png",
    "Young_man_running_in_panic_3ba6f26c_2K.png": "man-panic-run.png",
    "Man_reacting_in_shock_4e5fe81c_2K.png": "man-shock.png",
    "Man_looking_at_his_feet_5faf5920_2K.png": "man-look-feet.png",
    "Man_running_with_lightning_bolt_fb4893b2_2K.png": "man-lightning.png",
    "Man_doing_cautious_safety_shuffle_ecdf27de_2K.png": "man-shuffle-cautious.png",
    "Man_performing_safety_shuffle_walk_50183d17_2K.png": "man-shuffle-walk.png",
}

def flood_white_bg(im, thresh=246):
    w, h = im.size
    pix = im.load()
    visited = [[False] * h for _ in range(w)]
    q = deque()

    def is_white(x, y):
        r, g, b = pix[x, y][:3]
        return r > thresh and g > thresh and b > thresh and (max(r, g, b) - min(r, g, b)) < 10

    for x in range(w):
        for y in (0, h - 1):
            if is_white(x, y) and not visited[x][y]:
                visited[x][y] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_white(x, y) and not visited[x][y]:
                visited[x][y] = True
                q.append((x, y))

    while q:
        x, y = q.popleft()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[nx][ny] and is_white(nx, ny):
                visited[nx][ny] = True
                q.append((nx, ny))

    # Also remove enclosed pure-white gaps (e.g. between legs/arms) while sparing tiny specular/eye highlights (<1500 px)
    seen_inner = [[False] * h for _ in range(w)]
    for y in range(int(h * 0.25), int(h * 0.90)):
        for x in range(int(w * 0.15), int(w * 0.85)):
            if not visited[x][y] and not seen_inner[x][y] and is_white(x, y):
                r, g, b = pix[x, y][:3]
                if min(r, g, b) < 248:
                    continue
                comp = []
                iq = deque([(x, y)])
                seen_inner[x][y] = True
                while iq:
                    cx, cy = iq.popleft()
                    comp.append((cx, cy))
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and not visited[nx][ny] and not seen_inner[nx][ny]:
                            nr, ng, nb = pix[nx, ny][:3]
                            if nr > 246 and ng > 246 and nb > 246 and (max(nr, ng, nb) - min(nr, ng, nb)) < 10:
                                seen_inner[nx][ny] = True
                                iq.append((nx, ny))
                if len(comp) >= 1500:
                    for cx, cy in comp:
                        visited[cx][cy] = True
    return visited

def clear_bottom_right_watermark(rgba):
    w, h = rgba.size
    pix = rgba.load()
    x0, y0 = int(w * 0.72), int(h * 0.84)
    seen = set()
    for y in range(y0, h):
        for x in range(x0, w):
            if pix[x, y][3] > 0 and (x, y) not in seen:
                comp = []
                q = deque([(x, y)])
                seen.add((x, y))
                too_big = False
                while q:
                    cx, cy = q.popleft()
                    comp.append((cx, cy))
                    if len(comp) > 4500:
                        too_big = True
                        break
                    for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                        if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and pix[nx, ny][3] > 0:
                            seen.add((nx, ny))
                            q.append((nx, ny))
                if not too_big:
                    for cx, cy in comp:
                        pix[cx, cy] = (0, 0, 0, 0)

def process_char(src_name, out_name):
    im = Image.open(os.path.join(SRC_DIR, src_name)).convert("RGB")
    w, h = im.size
    bg = flood_white_bg(im, thresh=246)
    # Also check enclosed gaps between legs/arms on bottom white sneaker soles or torso gaps: skip shoes white soles!
    # Build smooth anti-aliased alpha matte
    alpha = Image.new("L", (w, h), 255)
    apix = alpha.load()
    for y in range(h):
        for x in range(w):
            if bg[x][y]:
                apix[x, y] = 0
    alpha = alpha.filter(ImageFilter.GaussianBlur(radius=0.9))
    apix = alpha.load()
    rgba = im.convert("RGBA")
    rpix = rgba.load()
    for y in range(h):
        for x in range(w):
            a = apix[x, y]
            if a < 115:
                rpix[x, y] = (0, 0, 0, 0)
            elif a < 238:
                na = int(((a - 115) / 123.0) * 255)
                r, g, b, _ = rpix[x, y]
                af = max(0.3, na / 255.0)
                nr = int(max(0, min(255, (r - (1 - af) * 252) / af)))
                ng = int(max(0, min(255, (g - (1 - af) * 252) / af)))
                nb = int(max(0, min(255, (b - (1 - af) * 252) / af)))
                rpix[x, y] = (nr, ng, nb, na)
    clear_bottom_right_watermark(rgba)
    out_path = os.path.join(CUTOUTS_DIR, out_name)
    rgba.save(out_path, "PNG")
    print(f"Cutout saved: {out_name} bbox={rgba.getbbox()}")

for src, out in CHAR_MAP.items():
    process_char(src, out)

# Clean diamond watermark in bottom-right of Empty_road_at_night_be316c70_2K.png -> bg-rainy-road.png
bg_im = Image.open(os.path.join(SRC_DIR, "Empty_road_at_night_be316c70_2K.png")).convert("RGB")
bw, bh = bg_im.size
bpix = bg_im.load()
# Fill bottom-right diamond region smoothly from surrounding dark asphalt pixel row above it
patch_y0, patch_y1 = int(bh * 0.87), int(bh * 0.96)
patch_x0, patch_x1 = int(bw * 0.78), int(bw * 0.91)
sample_y = patch_y0 - 4
for y in range(patch_y0, patch_y1):
    for x in range(patch_x0, patch_x1):
        bpix[x, y] = bpix[x, sample_y]
bg_im.save(os.path.join(CUTOUTS_DIR, "bg-rainy-road.png"), "PNG")
print("Cleaned bg-rainy-road.png")

# Visual cutout check sheet over dark slate
sheet = Image.new("RGB", (360 * 4, 640 * 2), (10, 18, 32))
for i, out_name in enumerate(CHAR_MAP.values()):
    p = Image.open(os.path.join(CUTOUTS_DIR, out_name)).convert("RGBA").resize((360, 640), Image.LANCZOS)
    sheet.paste(p, ((i % 4) * 360, (i // 4) * 640), p)
sheet.save(".remotion-tmp/ew_cutout_check.png")

# Pre-encode fast-seek proxy MP4s with frequent keyframes (-g 15) and stripped audio + clean ASCII names
CLIP_PREFIXES = [
    ("Brown_sparrow", "sparrow.mp4"),
    ("Cyan_sparks", "sparks.mp4"),
    ("Electric_ripples", "ripples.mp4"),
    ("Navy_sneakers", "shuffle.mp4"),
]
for prefix, out_name in CLIP_PREFIXES:
    matches = glob.glob(os.path.join(SRC_DIR, f"{prefix}*.mp4"))
    if not matches:
        print(f"MISSING CLIP: {prefix}")
        continue
    out_clip = os.path.join(CLIPS_DIR, out_name)
    subprocess.run([
        FFMPEG, "-y", "-loglevel", "error",
        "-i", matches[0],
        "-an",
        "-vf", "crop=1016:1806:0:0,scale=1080:1920:flags=lanczos",
        "-c:v", "libx264", "-preset", "fast", "-crf", "17",
        "-g", "15", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        out_clip
    ], check=True)
    print(f"Encoded fast-seek proxy: clips/{out_name}")

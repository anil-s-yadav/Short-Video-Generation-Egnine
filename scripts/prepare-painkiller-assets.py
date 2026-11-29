import os
import shutil
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from collections import deque

SRC = r"D:\Video-Generation_Egnine\public\The_Painkiller_Trap"
DST = r"D:\Video-Generation_Egnine\public\the-painkiller-trap"
INSP = r"D:\Video-Generation_Egnine\.remotion-tmp\pk-inspect"

os.makedirs(DST, exist_ok=True)
os.makedirs(os.path.join(DST, "clips"), exist_ok=True)
os.makedirs(INSP, exist_ok=True)

ffmpeg = next(
    os.path.join(r, "ffmpeg.exe")
    for r, _, fs in os.walk(r"D:\Video-Generation_Egnine\node_modules\@remotion")
    if "ffmpeg.exe" in fs
)


def copy_audio():
    shutil.copy2(os.path.join(SRC, "voiceover.mp3"), os.path.join(DST, "voiceover.mp3"))
    shutil.copy2(
        r"D:\Video-Generation_Egnine\public\reheated-cooking-oil\bgm.mp3",
        os.path.join(DST, "bgm.mp3"),
    )
    print("AUDIO COPIED -> voiceover.mp3 + bgm.mp3")


def find_file(prefix):
    for f in sorted(os.listdir(SRC)):
        if f.startswith(prefix):
            return os.path.join(SRC, f)
    raise FileNotFoundError(prefix)


def cutout_white(
    src_path,
    dst_path,
    white_thresh=232,
    max_chroma=22,
    clear_large_holes_min_area=0,
    keep_min_opaque_area=1500,
    feather_top_pct=0.0,
    feather_sides_pct=0.0,
    max_dim=1150,
    translucent_inner_white_alpha=None,
):
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape

    # Clear bottom-right Gemini sparkle corner region cleanly before flood-fill
    arr[max(0, h - 135):, max(0, w - 135):, :3] = 255

    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    max_rgb = np.maximum(np.maximum(r, g), b)
    min_rgb = np.minimum(np.minimum(r, g), b)
    is_bg_cand = (min_rgb >= white_thresh) & ((max_rgb - min_rgb) <= max_chroma)

    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if is_bg_cand[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_cand[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_cand[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_cand[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg_cand[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    # Optional: remove enclosed large studio white cavities without harming tiny chrome speculars
    if clear_large_holes_min_area > 0:
        inner_cand = is_bg_cand & (~visited)
        ys, xs = np.where(inner_cand)
        checked = np.zeros((h, w), dtype=bool)
        for sy, sx in zip(ys, xs):
            if checked[sy, sx]:
                continue
            comp = []
            cq = deque([(int(sy), int(sx))])
            checked[sy, sx] = True
            while cq:
                cy, cx = cq.popleft()
                comp.append((cy, cx))
                for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and not checked[ny, nx] and inner_cand[ny, nx]:
                        checked[ny, nx] = True
                        cq.append((ny, nx))
            if len(comp) >= clear_large_holes_min_area:
                for cy, cx in comp:
                    visited[cy, cx] = True

    alpha = np.where(visited, 0, a).astype(np.uint8)

    # Convert enclosed bright-white studio pockets into soft translucent glass instead of flat opaque paper
    if translucent_inner_white_alpha is not None:
        glass_cand = (alpha > 0) & (min_rgb >= 230) & ((max_rgb - min_rgb) <= 16)
        gys, gxs = np.where(glass_cand)
        gchecked = np.zeros((h, w), dtype=bool)
        pocket_mask = np.zeros((h, w), dtype=np.uint8)
        for sy, sx in zip(gys, gxs):
            if gchecked[sy, sx]:
                continue
            comp = []
            gq = deque([(int(sy), int(sx))])
            gchecked[sy, sx] = True
            while gq:
                cy, cx = gq.popleft()
                comp.append((cy, cx))
                for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and not gchecked[ny, nx] and glass_cand[ny, nx]:
                        gchecked[ny, nx] = True
                        gq.append((ny, nx))
            if len(comp) >= 120:
                for cy, cx in comp:
                    pocket_mask[cy, cx] = 255
        if np.any(pocket_mask):
            soft_pocket = np.array(
                Image.fromarray(pocket_mask, mode="L").filter(ImageFilter.GaussianBlur(radius=2.0)),
                dtype=np.float32,
            ) / 255.0
            scale = 1.0 - soft_pocket * (1.0 - float(translucent_inner_white_alpha) / 255.0)
            alpha = np.clip(alpha.astype(np.float32) * scale, 0, 255).astype(np.uint8)

    # Remove tiny isolated border specks / corner artifacts
    if keep_min_opaque_area > 0:
        fg_mask = alpha > 0
        oys, oxs = np.where(fg_mask)
        fchecked = np.zeros((h, w), dtype=bool)
        for sy, sx in zip(oys, oxs):
            if fchecked[sy, sx]:
                continue
            comp = []
            fq = deque([(int(sy), int(sx))])
            fchecked[sy, sx] = True
            while fq:
                cy, cx = fq.popleft()
                comp.append((cy, cx))
                for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and not fchecked[ny, nx] and fg_mask[ny, nx]:
                        fchecked[ny, nx] = True
                        fq.append((ny, nx))
            if len(comp) < keep_min_opaque_area:
                for cy, cx in comp:
                    alpha[cy, cx] = 0

    # Anti-halo outer fringe smoothing
    alpha_img = Image.fromarray(alpha, mode="L")
    eroded = np.array(alpha_img.filter(ImageFilter.MinFilter(3)))
    border = (alpha > 0) & (eroded == 0)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    fringe = border & (lum > (white_thresh - 24)) & ((max_rgb - min_rgb) <= max_chroma + 6)
    alpha[fringe] = np.clip((white_thresh + 5 - lum[fringe]) * 4.0, 0, 175).astype(np.uint8)

    arr[:, :, 3] = alpha
    out = Image.fromarray(arr, mode="RGBA")
    bb = out.getbbox()
    if bb:
        pad = 10
        out = out.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), min(w, bb[2] + pad), min(h, bb[3] + pad)))

    if feather_top_pct > 0 or feather_sides_pct > 0:
        farr = np.array(out, dtype=np.float32)
        fh, fw, _ = farr.shape
        my = np.ones(fh, dtype=np.float32)
        mx = np.ones(fw, dtype=np.float32)
        if feather_top_pct > 0:
            ft = max(2, int(fh * feather_top_pct))
            my[:ft] = np.linspace(0, 1, ft) ** 1.5
        if feather_sides_pct > 0:
            fs = max(2, int(fw * feather_sides_pct))
            mx[:fs] = np.linspace(0, 1, fs) ** 1.5
            mx[-fs:] = np.linspace(1, 0, fs) ** 1.5
        farr[:, :, 3] = np.clip(farr[:, :, 3] * (my[:, None] * mx[None, :]), 0, 255)
        out = Image.fromarray(farr.astype(np.uint8), "RGBA")

    if max(out.size) > max_dim:
        out.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    out.save(dst_path)
    print(f"CUTOUT {os.path.basename(dst_path)}: {out.size}")


def clean_bg(src_path, dst_path, br_crop_pct=0.08):
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    cropped = im.crop((0, 0, int(w * (1.0 - br_crop_pct)), int(h * (1.0 - br_crop_pct))))
    out = ImageOps.fit(cropped, (1080, 1920), method=Image.Resampling.LANCZOS)
    out.save(dst_path, quality=95)
    print(f"BG {os.path.basename(dst_path)}: {out.size}")


def make_proxy(src_name, dst_name):
    src_p = find_file(src_name)
    dst_p = os.path.join(DST, "clips", dst_name)
    vf = "crop=iw*0.92:ih*0.92:iw*0.04:0,scale=1080:1920:flags=lanczos"
    subprocess.run(
        [
            ffmpeg, "-y", "-i", src_p,
            "-an", "-vf", vf,
            "-c:v", "libx264", "-preset", "fast", "-crf", "17",
            "-g", "15", "-pix_fmt", "yuv420p",
            dst_p,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    print(f"PROXY {dst_name} OK")


def inspect_sheet():
    tiles = []
    files = [
        ("cutout-kidney.png", True),
        ("cutout-blister.png", True),
        ("cutout-pinched-vessel.png", True),
        ("cutout-nephron-filter.png", True),
        ("cutout-water-glass.png", True),
        ("cutout-stethoscope.png", True),
        ("bg-headache-man.png", False),
        ("bg-morning-table.png", False),
        ("bg-bedside-pill.png", False),
    ]
    for fn, is_cut in files:
        im = Image.open(os.path.join(DST, fn)).convert("RGBA")
        bg = Image.new("RGBA", im.size, (18, 28, 42, 255) if is_cut else (10, 12, 16, 255))
        bg.alpha_composite(im)
        cell = ImageOps.contain(bg.convert("RGB"), (340, 480))
        tile = Image.new("RGB", (360, 540), (14, 18, 26))
        tile.paste(cell, ((360 - cell.width) // 2, 12))
        ImageDraw.Draw(tile).text((12, 505), fn, fill=(255, 220, 110))
        tiles.append(tile)
    cols = 3
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 360, rows * 540), (8, 10, 14))
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 360, (i // cols) * 540))
    out_p = os.path.join(INSP, "clean_check.jpg")
    sheet.save(out_p, quality=92)
    print("CHECK SHEET:", out_p, sheet.size)


if __name__ == "__main__":
    copy_audio()
    cutout_white(find_file("Human_kidney"), os.path.join(DST, "cutout-kidney.png"), white_thresh=214, max_chroma=24)
    cutout_white(find_file("Blister_pack"), os.path.join(DST, "cutout-blister.png"), white_thresh=214, max_chroma=22)
    cutout_white(find_file("Kidney_blood_vessel"), os.path.join(DST, "cutout-pinched-vessel.png"), white_thresh=188, max_chroma=46)
    cutout_white(
        find_file("Kidney_filter_unit"),
        os.path.join(DST, "cutout-nephron-filter.png"),
        white_thresh=222,
        max_chroma=22,
        clear_large_holes_min_area=0,
        feather_top_pct=0.09,
        feather_sides_pct=0.07,
        translucent_inner_white_alpha=34,
    )
    cutout_white(find_file("Glass_filled"), os.path.join(DST, "cutout-water-glass.png"), white_thresh=210, max_chroma=24)
    cutout_white(
        find_file("Stethoscope"),
        os.path.join(DST, "cutout-stethoscope.png"),
        white_thresh=224,
        max_chroma=20,
        clear_large_holes_min_area=750,
    )
    clean_bg(find_file("Man_holding_head"), os.path.join(DST, "bg-headache-man.png"))
    clean_bg(find_file("Minimalist_home_dining"), os.path.join(DST, "bg-morning-table.png"))
    clean_bg(find_file("Person_pushing_pill"), os.path.join(DST, "bg-bedside-pill.png"))
    make_proxy("Hand_pushing_pill", "hand-pill.mp4")
    make_proxy("Man_drinking_water", "man-water.mp4")
    inspect_sheet()

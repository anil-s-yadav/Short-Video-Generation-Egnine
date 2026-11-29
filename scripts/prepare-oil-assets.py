import os
import json
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageOps
from collections import deque

SRC = r"D:\Video-Generation_Egnine\public\Reheated Cooking Oil"
DST = r"D:\Video-Generation_Egnine\public\reheated-cooking-oil"
INSP = r"D:\Video-Generation_Egnine\.remotion-tmp\oil-inspect"

os.makedirs(DST, exist_ok=True)
os.makedirs(os.path.join(DST, "clips"), exist_ok=True)
os.makedirs(os.path.join(DST, "audio"), exist_ok=True)
os.makedirs(INSP, exist_ok=True)

ffmpeg = next(
    os.path.join(r, "ffmpeg.exe")
    for r, _, fs in os.walk(r"D:\Video-Generation_Egnine\node_modules\@remotion")
    if "ffmpeg.exe" in fs
)
ffprobe = ffmpeg.replace("ffmpeg.exe", "ffprobe.exe")


def slice_audio():
    vo = os.path.join(SRC, "voiceover.mp3")
    # Exact silence midpoint boundaries (total = 36.205s unbroken coverage at 1.0x pitch)
    segs = [
        ("seg1.mp3", 0.00, 4.92),
        ("seg2.mp3", 4.92, 11.82),
        ("seg3.mp3", 11.82, 18.40),
        ("seg4.mp3", 18.40, 25.00),
        ("seg5.mp3", 25.00, 28.96),
        ("seg6.mp3", 28.96, 36.21),
    ]
    for name, st, en in segs:
        out_p = os.path.join(DST, "audio", name)
        subprocess.run(
            [
                ffmpeg, "-y", "-i", vo,
                "-ss", f"{st:.3f}", "-to", f"{en:.3f}",
                "-c:a", "libmp3lame", "-b:a", "192k",
                out_p,
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        info = json.loads(
            subprocess.check_output(
                [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "json", out_p]
            ).decode()
        )
        print(f"AUDIO {name}: {float(info['format']['duration']):.4f}s (target {en-st:.3f}s)")


def remove_white_bg_flood(
    src_path,
    dst_path,
    white_thresh=236,
    max_chroma=22,
    clear_inner_holes=False,
    max_dim=1150,
):
    """Flood-fill remove white/light-grey studio backdrop + shadows + corner Gemini star."""
    im = Image.open(src_path).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape

    # Clear bottom-right Gemini sparkle corner region cleanly before flood-fill
    arr[max(0, h - 135):, max(0, w - 135):, :3] = 255

    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]
    max_rgb = np.maximum(np.maximum(r, g), b)
    min_rgb = np.minimum(np.minimum(r, g), b)
    is_bg_cand = (min_rgb >= white_thresh) & ((max_rgb - min_rgb) <= max_chroma)

    if clear_inner_holes:
        visited = is_bg_cand
    else:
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

    alpha = np.where(visited, 0, a).astype(np.uint8)

    from PIL import ImageFilter
    alpha_img = Image.fromarray(alpha, mode="L")
    eroded = alpha_img.filter(ImageFilter.MinFilter(3))
    eroded_arr = np.array(eroded)
    border = (alpha > 0) & (eroded_arr == 0)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    fringe = border & (lum > (white_thresh - 25)) & ((max_rgb - min_rgb) <= max_chroma + 6)
    alpha[fringe] = np.clip((white_thresh + 5 - lum[fringe]) * 4.0, 0, 175).astype(np.uint8)

    arr[:, :, 3] = alpha
    out = Image.fromarray(arr, mode="RGBA")
    bbox = out.getbbox()
    if bbox:
        pad = 10
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        y1 = min(h, bbox[3] + pad)
        out = out.crop((x0, y0, x1, y1))

    if max(out.size) > max_dim:
        out.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    out.save(dst_path)
    print(f"CUTOUT {os.path.basename(dst_path)}: {out.size}")


def clean_alpha_prop(src_path, dst_path, max_dim=1150):
    """Trim & resize pre-cut RGBA prop cleanly."""
    im = Image.open(src_path).convert("RGBA")
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    if max(im.size) > max_dim:
        im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    im.save(dst_path)
    print(f"ALPHA PROP {os.path.basename(dst_path)}: {im.size}")


def clean_bg(src_path, dst_path, top_crop_pct=0.0, br_crop_pct=0.06):
    im = Image.open(src_path).convert("RGB")
    w, h = im.size
    y0 = int(h * top_crop_pct)
    x1 = int(w * (1.0 - br_crop_pct))
    y1 = int(h * (1.0 - br_crop_pct))
    cropped = im.crop((0, y0, x1, y1))
    # Fill exact 1080x1920 cleanly with center-cover aspect crop
    out = ImageOps.fit(cropped, (1080, 1920), method=Image.Resampling.LANCZOS)
    out.save(dst_path, quality=95)
    print(f"BG {os.path.basename(dst_path)}: {out.size}")


def make_video_proxy(src_name, dst_name):
    src_p = os.path.join(SRC, src_name)
    dst_p = os.path.join(DST, "clips", dst_name)
    # Slight 6% crop trims bottom-right Veo watermark cleanly while keeping 1080x1920 aspect ratio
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
    print(f"VIDEO PROXY {dst_name} OK")


def inspect_sheet():
    tiles = []
    files = [
        ("cutout-heart.png", True),
        ("cutout-molecule.png", True),
        ("cutout-black-oil-bowl.png", True),
        ("cutout-pooris.png", True),
        ("cutout-plaque-artery.png", True),
        ("cutout-clean-oil-bowl.png", True),
        ("cutout-samosa.png", True),
        ("bg-clean-pan.png", False),
        ("bg-hot-kadhai.png", False),
        ("bg-street-stall.png", False),
    ]
    for fn, is_cut in files:
        p = os.path.join(DST, fn)
        im = Image.open(p).convert("RGBA")
        # Checker/slate background so halo issues jump out immediately!
        bg = Image.new("RGBA", im.size, (18, 28, 42, 255) if is_cut else (10, 12, 16, 255))
        bg.alpha_composite(im)
        cell = ImageOps.contain(bg.convert("RGB"), (340, 480))
        tile = Image.new("RGB", (360, 540), (14, 18, 26))
        tile.paste(cell, ((360 - cell.width) // 2, 12))
        d = ImageDraw.Draw(tile)
        d.text((12, 505), fn, fill=(255, 220, 110))
        tiles.append(tile)

    cols = 4
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 360, rows * 540), (8, 10, 14))
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 360, (i // cols) * 540))
    out_p = os.path.join(INSP, "clean_check.jpg")
    sheet.save(out_p, quality=92)
    print("CHECK SHEET:", out_p, sheet.size)


if __name__ == "__main__":
    slice_audio()
    remove_white_bg_flood(
        os.path.join(SRC, "Anatomical_model_of_human_heart_cb482bac.png"),
        os.path.join(DST, "cutout-heart.png"),
        white_thresh=238,
    )
    remove_white_bg_flood(
        os.path.join(SRC, "Chemical_molecule_breaking_apart_5f2d29a6.png"),
        os.path.join(DST, "cutout-molecule.png"),
        white_thresh=216,
        max_chroma=24,
        clear_inner_holes=True,
    )
    remove_white_bg_flood(
        os.path.join(SRC, "Clear_glass_bowl_with_oil_93f2001a.png"),
        os.path.join(DST, "cutout-black-oil-bowl.png"),
        white_thresh=192,
        max_chroma=22,
    )
    remove_white_bg_flood(
        os.path.join(SRC, "Fried_Indian_pooris_on_white_81ca7a8b.png"),
        os.path.join(DST, "cutout-pooris.png"),
        white_thresh=194,
        max_chroma=24,
    )
    plaque_src = next(
        os.path.join(SRC, f) for f in os.listdir(SRC) if f.startswith("Plaque_narrowing")
    )
    remove_white_bg_flood(
        plaque_src,
        os.path.join(DST, "cutout-plaque-artery.png"),
        white_thresh=236,
    )
    clean_alpha_prop(
        os.path.join(SRC, "prop-clean-oil-bowl.png"),
        os.path.join(DST, "cutout-clean-oil-bowl.png"),
    )
    clean_alpha_prop(
        os.path.join(SRC, "prop-samosa.png"),
        os.path.join(DST, "cutout-samosa.png"),
    )
    clean_bg(
        os.path.join(SRC, "Oil_in_pan_on_stove_b08e4d9d.png"),
        os.path.join(DST, "bg-clean-pan.png"),
        top_crop_pct=0.0,
        br_crop_pct=0.06,
    )
    # Oil_heating_in_iron_kadhai_d016e9df.png had beige wall on top ~30%
    clean_bg(
        os.path.join(SRC, "Oil_heating_in_iron_kadhai_d016e9df.png"),
        os.path.join(DST, "bg-hot-kadhai.png"),
        top_crop_pct=0.31,
        br_crop_pct=0.06,
    )
    clean_bg(
        os.path.join(SRC, "Samosa_stall_cooking_street_food_0e96d499.png"),
        os.path.join(DST, "bg-street-stall.png"),
        top_crop_pct=0.0,
        br_crop_pct=0.06,
    )
    make_video_proxy("Oil_boiling_in_iron_kadhai_8ea9c6e5_1080p.mp4", "oil-street-boil.mp4")
    make_video_proxy("Oil_heating_in_iron_kadhai_5d18c81b_1080p.mp4", "oil-flame-heat.mp4")
    inspect_sheet()

import os
import shutil
import numpy as np
from PIL import Image, ImageDraw, ImageFont

os.makedirs("scratch", exist_ok=True)
if not os.path.exists("scratch/Surah Nas.orig.png"):
    shutil.copy2("Supplications/Surah Nas.png", "scratch/Surah Nas.orig.png")

baq = Image.open("Supplications/Surah Baqarah 285-286.png").convert("RGBA")
ba = np.array(baq)


def trim_rgba(im, pad=0):
    arr = np.array(im)
    ys, xs = np.where(arr[:, :, 3] > 8)
    if len(xs) == 0:
        return im
    x0, x1 = max(0, int(xs.min()) - pad), min(arr.shape[1], int(xs.max()) + 1 + pad)
    y0, y1 = max(0, int(ys.min()) - pad), min(arr.shape[0], int(ys.max()) + 1 + pad)
    return im.crop((x0, y0, x1, y1))


def find_split_x(arr_slice, target_x, search_radius=450):
    col_cnt = (arr_slice[:, :, 3] > 10).sum(axis=0)
    x_min = max(0, target_x - search_radius)
    x_max = min(arr_slice.shape[1], target_x + search_radius)
    # Prefer widest zero-pixel gap near target_x
    best_gap = None
    best_dist = 10**9
    in_gap = False
    gs = 0
    for x in range(x_min, x_max):
        if col_cnt[x] == 0 and not in_gap:
            gs = x
            in_gap = True
        elif col_cnt[x] > 0 and in_gap:
            if x - gs >= 10:
                mid = (gs + x - 1) // 2
                dist = abs(mid - target_x)
                if dist < best_dist:
                    best_dist = dist
                    best_gap = mid
            in_gap = False
    if best_gap is not None:
        return best_gap
    # Fallback: minimum pixel column
    return int(np.argmin(col_cnt[x_min:x_max])) + x_min


def compose_vertical_lines(line_imgs, line_gap=52, pad_x=40, pad_y=36):
    line_imgs = [trim_rgba(im) for im in line_imgs]
    max_w = max(im.width for im in line_imgs)
    total_h = sum(im.height for im in line_imgs) + line_gap * (len(line_imgs) - 1)
    canvas = Image.new("RGBA", (max_w + pad_x * 2, total_h + pad_y * 2), (0, 0, 0, 0))
    y = pad_y
    for im in line_imgs:
        # Right-align Arabic lines inside the max_w block, centered on canvas
        x = pad_x + (max_w - im.width)
        canvas.alpha_composite(im, (x, y))
        y += im.height + line_gap
    return trim_rgba(canvas, pad=28)


# ------------------------------------------------------------
# 1. Surah Baqarah 285 (split L1 into 2 lines + L2 -> 3 lines)
# ------------------------------------------------------------
l1 = baq.crop((460, 30, 4710, 305))
l1_arr = np.array(l1)
# Split near x = 2433 in original -> 2433 - 460 = 1973
split_285 = find_split_x(l1_arr, 2433 - 460, search_radius=250)
b285_l1 = l1.crop((split_285, 0, l1.width, l1.height))
b285_l2 = l1.crop((0, 0, split_285, l1.height))
b285_l3 = baq.crop((1960, 304, 4490, 510))

b285_out = compose_vertical_lines([b285_l1, b285_l2, b285_l3], line_gap=48)
b285_out.save("Supplications/Surah Baqarah 285.png")
print("Saved Surah Baqarah 285.png:", b285_out.size)

# ------------------------------------------------------------
# 2. Surah Baqarah 286 (split L3, L4a, L4b -> 6 balanced lines)
# ------------------------------------------------------------
l3 = baq.crop((425, 514, 4710, 765))
l3_arr = np.array(l3)
split_l3 = find_split_x(l3_arr, 2547 - 425, search_radius=300)
b286_l1 = l3.crop((split_l3, 0, l3.width, l3.height))
b286_l2 = l3.crop((0, 0, split_l3, l3.height))

l4a = baq.crop((425, 770, 4495, 1002))
l4a_arr = np.array(l4a)
split_l4a = find_split_x(l4a_arr, l4a.width // 2, search_radius=350)
b286_l3 = l4a.crop((split_l4a, 0, l4a.width, l4a.height))
b286_l4 = l4a.crop((0, 0, split_l4a, l4a.height))

l4b = baq.crop((425, 1002, 4495, 1205))
l4b_arr = np.array(l4b)
split_l4b = find_split_x(l4b_arr, l4b.width // 2, search_radius=350)
b286_l5 = l4b.crop((split_l4b, 0, l4b.width, l4b.height))
b286_l6 = l4b.crop((0, 0, split_l4b, l4b.height))

b286_out = compose_vertical_lines(
    [b286_l1, b286_l2, b286_l3, b286_l4, b286_l5, b286_l6], line_gap=44
)
b286_out.save("Supplications/Surah Baqarah 286.png")
print("Saved Surah Baqarah 286.png:", b286_out.size)

# ------------------------------------------------------------
# 3. Extract ornate rosette ring from Baqarah L1 (x=4515..4708)
#    and build markers ١..٦ matching Surah Nas ink color
# ------------------------------------------------------------
nas = Image.open("scratch/Surah Nas.orig.png").convert("RGBA")
na = np.array(nas)
# Sample dominant dark ink color from Surah Nas
dark_mask = na[:, :, 3] > 200
ink_rgb = tuple(int(np.median(na[:, :, c][dark_mask])) for c in range(3))
print("Surah Nas ink RGB:", ink_rgb)

rosette_src = trim_rgba(baq.crop((4515, 70, 4708, 280)))
r_arr = np.array(rosette_src)
# Recolor rosette to exact Surah Nas ink color while preserving alpha
r_recolored = np.zeros_like(r_arr)
r_recolored[:, :, 0] = ink_rgb[0]
r_recolored[:, :, 1] = ink_rgb[1]
r_recolored[:, :, 2] = ink_rgb[2]
r_recolored[:, :, 3] = r_arr[:, :, 3]
# Clear inner digits inside circle (keep outer ornate border)
h_r, w_r = r_recolored.shape[:2]
yy, xx = np.ogrid[:h_r, :w_r]
cy, cx = h_r * 0.52, w_r * 0.50
inner_r = min(h_r, w_r) * 0.30
clear_mask = ((xx - cx) ** 2 + (yy - cy) ** 2) < (inner_r ** 2)
r_recolored[clear_mask, 3] = 0
rosette_ring = Image.fromarray(r_recolored, "RGBA").resize((156, 178), Image.Resampling.LANCZOS)

arabic_digits = ["١", "٢", "٣", "٤", "٥", "٦"]
try:
    font_num = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 72)
except Exception:
    font_num = ImageFont.load_default()


def make_ayah_marker(idx):
    m = rosette_ring.copy()
    d = ImageDraw.Draw(m)
    txt = arabic_digits[idx]
    bbox = d.textbbox((0, 0), txt, font=font_num)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = (m.width - tw) / 2 - bbox[0]
    ty = (m.height * 0.52 - th / 2) - bbox[1]
    d.text((tx, ty), txt, font=font_num, fill=(*ink_rgb, 255))
    return m


# ------------------------------------------------------------
# 4. Compose Surah Nas into 3 clean RTL lines with markers ١..٦
# ------------------------------------------------------------
n_rows = [(125, 432), (512, 768), (852, 1128), (1192, 1456), (1512, 1800), (1872, 2132)]
ayah_imgs = [trim_rgba(nas.crop((0, y0, nas.width, y1))) for (y0, y1) in n_rows]
markers = [make_ayah_marker(i) for i in range(6)]


def compose_rtl_line(pairs, word_gap=44, marker_gap=26):
    # pairs: list of (ayah_img, marker_img) in reading order (Ayah 1 first on RIGHT)
    max_h = max(max(a.height, m.height) for a, m in pairs)
    total_w = sum(a.width + marker_gap + m.width for a, m in pairs) + word_gap * (len(pairs) - 1)
    line_im = Image.new("RGBA", (total_w, max_h), (0, 0, 0, 0))
    cursor_x = total_w  # build RTL from right edge
    for a, m in pairs:
        cursor_x -= a.width
        ay = (max_h - a.height) // 2
        line_im.alpha_composite(a, (cursor_x, ay))
        cursor_x -= (marker_gap + m.width)
        my = int((max_h - m.height) * 0.56)
        line_im.alpha_composite(m, (cursor_x, my))
        cursor_x -= word_gap
    return trim_rgba(line_im)


nas_l1 = compose_rtl_line([(ayah_imgs[0], markers[0]), (ayah_imgs[1], markers[1]), (ayah_imgs[2], markers[2])])
nas_l2 = compose_rtl_line([(ayah_imgs[3], markers[3]), (ayah_imgs[4], markers[4])])
nas_l3 = compose_rtl_line([(ayah_imgs[5], markers[5])])

# Center each line horizontally for balanced Surah presentation
max_nw = max(nas_l1.width, nas_l2.width, nas_l3.width)
line_gap_n = 74
pad_nx, pad_ny = 36, 36
total_nh = nas_l1.height + nas_l2.height + nas_l3.height + line_gap_n * 2
nas_canvas = Image.new("RGBA", (max_nw + pad_nx * 2, total_nh + pad_ny * 2), (0, 0, 0, 0))
cy = pad_ny
for lim in (nas_l1, nas_l2, nas_l3):
    lx = pad_nx + (max_nw - lim.width) // 2
    nas_canvas.alpha_composite(lim, (lx, cy))
    cy += lim.height + line_gap_n

nas_out = trim_rgba(nas_canvas, pad=28)
nas_out.save("Supplications/Surah Nas.png")
print("Saved Surah Nas.png (3-line):", nas_out.size)

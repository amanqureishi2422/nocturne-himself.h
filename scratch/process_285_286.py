import numpy as np
from PIL import Image

INK_RGB = (43, 24, 29)  # Exact match to Supplications/Distress and Hardship.png

src = Image.open("Supplications/285-286.png").convert("RGBA")
arr = np.array(src, dtype=np.float32)

# Check if source already uses alpha transparency or opaque black-on-white
if (arr[:, :, 3] < 250).any():
    alpha = arr[:, :, 3].astype(np.uint8)
else:
    gray = arr[:, :, :3].mean(axis=2)
    alpha = np.clip((215.0 - gray) / (215.0 - 80.0) * 255.0, 0.0, 255.0).astype(np.uint8)

alpha[:6, :] = 0
alpha[-6:, :] = 0
alpha[:, :6] = 0
alpha[:, -6:] = 0

recolored = np.zeros((arr.shape[0], arr.shape[1], 4), dtype=np.uint8)
recolored[:, :, 0] = INK_RGB[0]
recolored[:, :, 1] = INK_RGB[1]
recolored[:, :, 2] = INK_RGB[2]
recolored[:, :, 3] = alpha
clean_im = Image.fromarray(recolored, "RGBA")

H, W = alpha.shape
row_sum = (alpha > 40).sum(axis=1)
approx_step = H / 11.0
valleys = [0]
for k in range(1, 11):
    center = int(k * approx_step)
    y0 = max(valleys[-1] + 80, center - 45)
    y1 = min(H - 80, center + 45)
    v = int(np.argmin(row_sum[y0:y1])) + y0
    valleys.append(v)
valleys.append(H)

print("Valleys:", valleys)

def trim_rgba(im, pad=0):
    a = np.array(im)[:, :, 3]
    ys, xs = np.where(a > 20)
    if len(xs) == 0:
        return im
    x0, x1 = max(0, int(xs.min()) - pad), min(im.width, int(xs.max()) + 1 + pad)
    y0, y1 = max(0, int(ys.min()) - pad), min(im.height, int(ys.max()) + 1 + pad)
    return im.crop((x0, y0, x1, y1))

line_imgs = [clean_im.crop((0, valleys[i], W, valleys[i + 1])) for i in range(11)]

# Split Line 5 (index 4) at exact gap between ٢٨٥ rosette (right) and لَا (left)
best_x = 863

l5_right_285 = trim_rgba(line_imgs[4].crop((best_x, 0, W, line_imgs[4].height)))
l5_left_286 = trim_rgba(line_imgs[4].crop((0, 0, best_x, line_imgs[4].height)))

lines_285 = [trim_rgba(line_imgs[i]) for i in range(4)] + [l5_right_285]
lines_286 = [l5_left_286] + [trim_rgba(line_imgs[i]) for i in range(5, 11)]


def join_rtl(parts, gap=46):
    parts = [trim_rgba(p) for p in parts if p.width > 0]
    max_h = max(p.height for p in parts)
    total_w = sum(p.width for p in parts) + gap * (len(parts) - 1)
    canvas = Image.new("RGBA", (total_w, max_h), (0, 0, 0, 0))
    cx = total_w
    for p in parts:
        cx -= p.width
        py = (max_h - p.height) // 2
        canvas.alpha_composite(p, (cx, py))
        cx -= gap
    return trim_rgba(canvas)


def stack_lines(rows, line_gap=44, center=False):
    rows = [trim_rgba(r) for r in rows]
    max_w = max(r.width for r in rows)
    total_h = sum(r.height for r in rows) + line_gap * (len(rows) - 1)
    canvas = Image.new("RGBA", (max_w + 48, total_h + 48), (0, 0, 0, 0))
    cy = 24
    for r in rows:
        rx = 24 + ((max_w - r.width) // 2 if center else (max_w - r.width))
        canvas.alpha_composite(r, (rx, cy))
        cy += r.height + line_gap
    return trim_rgba(canvas, pad=24)


r285_1 = join_rtl([lines_285[0], lines_285[1]], gap=44)
r285_2 = join_rtl([lines_285[2], lines_285[3]], gap=44)
r285_3 = lines_285[4]
out_285 = stack_lines([r285_1, r285_2, r285_3], line_gap=42, center=True)
out_285.save("Supplications/Surah Baqarah 285.png")
print("Saved Surah Baqarah 285.png:", out_285.size)

r286_1 = join_rtl([lines_286[0], lines_286[1]], gap=44)
r286_2 = join_rtl([lines_286[2], lines_286[3]], gap=44)
r286_3 = join_rtl([lines_286[4], lines_286[5]], gap=44)
r286_4 = lines_286[6]
out_286 = stack_lines([r286_1, r286_2, r286_3, r286_4], line_gap=42, center=True)
out_286.save("Supplications/Surah Baqarah 286.png")
print("Saved Surah Baqarah 286.png:", out_286.size)

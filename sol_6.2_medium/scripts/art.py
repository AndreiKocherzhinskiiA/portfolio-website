"""Render the original circuit plate and project illustrations (requires Pillow)."""

from pathlib import Path
from random import Random
from math import cos, sin, pi, exp
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[1]
media = root / "public" / "media"
rng = Random(42)


def plate(size, base, tint):
    im = Image.new("RGB", size)
    w, h = size
    im.putdata([
        tuple(max(0, min(255, int(b + t * exp(-((x/w-.65)**2 + (y/h-.45)**2)*6.8) + grain)))
              for b, t in zip(base, tint))
        for y in range(h) for x in range(w)
        for grain in [rng.uniform(-2, 2)]
    ])
    return im


def pads(draw, p, color, radius=5):
    x, y = p
    draw.ellipse((x-radius, y-radius, x+radius, y+radius), outline=color, width=1)
    draw.ellipse((x-1, y-1, x+1, y+1), fill=color)


def grid(draw, w, h):
    for x in range(20, w, 20):
        draw.line((x, 0, x, h), fill="#1b3738")
    for y in range(20, h, 20):
        draw.line((0, y, w, y), fill="#1b3738")
    for x in range(40, w, 80):
        for y in range(40, h, 80):
            draw.line((x-3,y,x+3,y), fill="#496762")
            draw.line((x,y-3,x,y+3), fill="#496762")


board = plate((900, 600), (12, 28, 29), (11, 28, 26))
d = ImageDraw.Draw(board)
grid(d, 900, 600)
d.rectangle((22, 22, 878, 578), outline="#42635c")
d.rectangle((29, 29, 871, 571), outline="#294845")

for x, y in ((48,48),(852,48),(48,552),(852,552)):
    d.ellipse((x-10, y-10, x+10, y+10), outline="#507c73", width=2)
    d.ellipse((x-5, y-5, x+5, y+5), outline="#355753")

copper = ["#305955", "#38635b", "#447f72", "#599286", "#596e59"]
for index in range(18):
    ox = index * 8
    ax, ay = 54 + ox, 321 - ox
    points = [(ax, ay), (152+ox, ay), (229+ox, ay-77), (300+ox, ay-77),
              (386+ox, ay-163), (545+ox, ay-163)]
    if points[-1][1] < 53:
        points = points[:4]
    color = copper[index % len(copper)]
    d.line(points, fill=color, width=2)
    pads(d, points[0], color, 4)
    pads(d, points[-1], color, 4)

for index in range(18):
    ox = index * 8
    pts = [(70+ox, 450+ox*.47), (214+ox, 450+ox*.47), (328+ox,336+ox*.47),
           (408+ox,336+ox*.47), (515+ox,229+ox*.47), (657+ox,229+ox*.47),
           (744+ox,142+ox*.47)]
    if pts[-1][0] > 856:
        pts = pts[:-1]
    color = copper[(index+2) % len(copper)]
    d.line(pts, fill=color, width=2)
    pads(d, pts[0], color, 3)
    pads(d, pts[-1], color, 4)

for index in range(13):
    ox = index*8
    pts = [(397+ox, 547), (397+ox, 522+ox*.24), (489+ox, 430+ox*.24),
           (623+ox, 430+ox*.24), (710+ox, 343+ox*.24), (840, 343+ox*.24)]
    color = copper[index % len(copper)]
    d.line(pts, fill=color, width=2)
    pads(d, pts[0], color, 3)
    pads(d, pts[-1], color, 4)

for x, y, ww, hh in [(560, 73, 102, 50),(708, 444, 88, 63),(108,100,76,53),(735,77,74,29),(86,477,55,40)]:
    d.rectangle((x,y,x+ww,y+hh), fill="#142e2e", outline="#497064", width=2)
    for off in range(8, ww-5, 10):
        d.rectangle((x+off,y-5,x+off+2,y+4), fill="#5c8779")
        d.rectangle((x+off,y+hh-4,x+off+2,y+hh+5), fill="#5c8779")
    d.rectangle((x+7,y+7,x+ww-7,y+hh-7), outline="#34564e")
    pads(d,(x+ww-14,y+14),"#76958b",3)

for x, y in [(333,232),(472,317),(515,409),(680,175),(267,428),(760,390)]:
    d.rectangle((x-12,y-12,x+12,y+12), fill="#1e3b37", outline="#739284", width=1)
    pads(d,(x,y),"#9cb3a2",7)

for index in range(22):
    x = 211 + (index % 11)*8
    y = 93 + (index//11)*11
    pads(d,(x,y),"#4e756a",2)

board.save(media / "board.webp", quality=87)

mesa = plate((960, 560), (49, 43, 32), (68, 43, 19))
d = ImageDraw.Draw(mesa)
for x in range(25,960,25):
    d.line((x,0,x,560),fill="#544c3b")
for y in range(25,560,25):
    d.line((0,y,960,y),fill="#544c3b")
d.rectangle((160,90,800,476),outline="#c1aa7c",width=2)
d.rectangle((168,98,792,468),outline="#8d7653")
d.line([(160,168),(276,168),(276,90)], fill="#b19c76",width=2)
d.line([(677,476),(677,370),(800,370)], fill="#b19c76",width=2)
d.line([(472,115),(472,427)], fill="#c8a775",width=2)
d.line([(265,284),(704,284)], fill="#c8a775",width=2)
for i, (x,y) in enumerate([(317,195),(472,195),(625,195),(317,370),(472,370),(625,370),(704,284),(265,284)]):
    c = "#f6bf81" if i == 4 else "#bca37a"
    d.rounded_rectangle((x-40,y-23,x+40,y+23),radius=8,fill="#40392c",outline=c,width=2)
    for off in (-18,18):
        d.rectangle((x+off-6,y-31,x+off+6,y-24), outline=c)
        d.rectangle((x+off-6,y+24,x+off+6,y+31), outline=c)
    d.text((x-8,y-5),f"{i+1:02}",fill="#f4d9aa")
mesa.save(media / "mesaflow.webp",quality=86)

zappy = plate((960, 560), (19, 38, 45), (21, 35, 43))
d = ImageDraw.Draw(zappy)
def iso(u,v):
    return (480+(u-v)*38,90+(u+v)*22)
for u in range(10):
    for v in range(10):
        d.polygon([iso(u,v),iso(u+1,v),iso(u+1,v+1),iso(u,v+1)],
                  fill=rng.choice(["#263f46","#29444b","#33545a","#315058"]),outline="#57747b")
for start in [(0.5,6.5),(5.5,0.5),(8.5,5.5),(7.5,8.5),(2.5,3.5)]:
    x,y=iso(*start)
    end=iso(4.5,4.5)
    d.line([(x,y),end],fill="#dcb07f",width=2)
    d.line((x,y,x,y-23),fill="#e3c6a2",width=2)
    pads(d,(x,y-25),"#f8d4a6",6)
x,y=iso(4.5,4.5)
for rad in (10,20,34):
    d.ellipse((x-rad,y-rad*.6,x+rad,y+rad*.6),outline="#f4c08c",width=2)
zappy.save(media / "zappy.webp",quality=87)

for source, target, max_size, quality in (
    ("sensai-source.png", "sensai.webp", (1400, 850), 89),
    ("sonora-source.png", "sonora.webp", (480, 480), 89),
    ("sonora-screens.png", "sonora-app.webp", (1440, 900), 86),
):
    with Image.open(root / "scripts" / "assets" / source) as im:
        im.thumbnail(max_size)
        im.save(media / target, quality=quality)


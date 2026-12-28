#!/usr/bin/env python3
"""Make the profile's two looping GIF cards from the original SVG artwork.

Requires Python 3.10+, Pillow, Inkscape and Liberation Mono fonts.
Run: python scripts/animate_profile.py
The original SVG files remain available for reduced-motion readers.
"""
from __future__ import annotations

import math
from pathlib import Path
import re
import subprocess
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
NAMESPACE = "{http://www.w3.org/2000/svg}"
FONT = "LiberationMono-Regular.ttf"
OVERSAMPLE = 2

def raster(svg: str, bg: str) -> Image.Image:
    """Render the unchanged SVG frame and type at native card resolution."""
    with tempfile.TemporaryDirectory() as tmp:
        source = Path(tmp) / "base.svg"
        png = Path(tmp) / "base.png"
        source.write_text(svg, encoding="utf-8")
        subprocess.run(
            ["inkscape", str(source), "--export-filename=" + str(png)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        with Image.open(png) as image:
            base = Image.new("RGBA", image.size, bg)
            base.alpha_composite(image.convert("RGBA"))
            return base.convert("RGB")

def font(size: float) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT, round(size * OVERSAMPLE))

def draw_glyphs(base: Image.Image, points: list[tuple[float, float, str, str]], *,
                origin: tuple[int, int], size: tuple[int, int], fontsize: float,
                anchor: str) -> Image.Image:
    """Subpixel glyph placement without blurring the original card typography."""
    x0, y0 = origin
    w, h = size
    layer = Image.new("RGBA", (w*OVERSAMPLE, h*OVERSAMPLE))
    draw = ImageDraw.Draw(layer)
    glyph_font = font(fontsize)
    for x, y, glyph, color in points:
        draw.text(((x-x0)*OVERSAMPLE, (y-y0)*OVERSAMPLE),
                  glyph, font=glyph_font, fill=color, anchor=anchor)
    layer = layer.resize((w,h), Image.Resampling.LANCZOS)
    frame = base.copy()
    frame.paste(layer, origin, layer)
    return frame

def bat_frames(theme: str) -> list[Image.Image]:
    source = (ASSETS / f"los33r-nocturne-{theme}.svg").read_text()
    root = ET.fromstring(source)
    group = root.find(NAMESPACE + "g")
    assert group is not None
    points = [(float(t.attrib["x"]), float(t.attrib["y"]),
               t.text or "", t.attrib["fill"]) for t in group]
    bg = "#0b0c0e" if theme == "dark" else "#f5f4f0"
    # The unmodified typography, border, and background particles stay still.
    base = raster(re.sub(r"<g\b.*?</g>", "", source, flags=re.S), bg)
    frames = []
    for i in range(30):
        phase = 2*math.pi*i/30
        flap = (1-math.cos(phase))/2
        bob = 3.5*math.sin(phase)
        animated = []
        for x, y, glyph, color in points:
            # Wing roots stay close to the original torso; distant membrane
            # glyphs sweep down and inward. No texture or colors are changed.
            span = abs(x - 743)
            wing = max(0.0, min(1.0, (span - 20) / 180))**1.28
            px = x + (743-x)*0.12*wing*flap + 2.0*math.sin(phase)
            py = y + 57*flap*wing + bob
            animated.append((px, py, glyph, color))
        frames.append(draw_glyphs(base, animated, origin=(510, 50),
                                 size=(454, 220), fontsize=10, anchor="ms"))
    return frames

VERTS = [(-1,-.82,-1),(1,-.82,-1),(1,-.82,1),(-1,-.82,1),(0,1.34,0)]
FACES = [(0,1,4),(1,2,4),(2,3,4),(3,0,4),(3,2,1),(3,1,0)]
GLYPHS = ".:+=ox#%@"

def project(v: tuple[float, float, float], angle: float) -> tuple[float, float, float]:
    x,y,z = v
    c,s = math.cos(angle),math.sin(angle)
    x,z = x*c+z*s,-x*s+z*c
    c,s = math.cos(-.22),math.sin(-.22)
    y,z = y*c-z*s,y*s+z*c
    f = 5.1/(5.1-z)
    return 760+x*66*f,112-y*66*f,z

def pyramid_points(angle: float, colors: list[str]) -> list[tuple[float,float,str,str]]:
    pts = [project(v, angle) for v in VERTS]
    cells = {}
    sx,sy = 6.2,8.3
    for fi,(ia,ib,ic) in enumerate(FACES):
        a,b,c = [pts[i] for i in (ia,ib,ic)]
        denom = (b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(denom)<.001:
            continue
        # Face shading changes continuously as the original mesh rotates.
        shade = .61 + .19*math.cos(angle + fi*math.pi/2 - .45) if fi < 4 else .32
        for iy in range(int(min(a[1],b[1],c[1])/sy),int(max(a[1],b[1],c[1])/sy)+1):
            for ix in range(int(min(a[0],b[0],c[0])/sx),int(max(a[0],b[0],c[0])/sx)+1):
                x,y=(ix+.5)*sx,(iy+.5)*sy
                A=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/denom
                B=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/denom
                C=1-A-B
                if min(A,B,C)<-.02 or not 25<y<194:
                    continue
                z=A*a[2]+B*b[2]+C*c[2]
                if (ix,iy) in cells and cells[ix,iy][0]>z:
                    continue
                # Texture depends on barycentric surface coordinates, not
                # frame-specific randomness; glyphs retain the ASCII grid.
                detail=.12*math.sin(A*27+B*11)+.045*math.cos(A*52-B*26)
                value=max(.12,min(.99,shade+detail+(.17 if min(A,B,C)<.045 else 0)))
                cells[ix,iy]=(z,value)
    return [((ix+.5)*sx,(iy+.8)*sy,GLYPHS[min(8,int(value*9))],
             colors[min(4,int(value*5))]) for (ix,iy),(_,value) in sorted(cells.items())]

def pyramid_frames(theme: str) -> list[Image.Image]:
    source=(ASSETS / f"self-link-{theme}.svg").read_text()
    bg="#0b0c0e" if theme=="dark" else "#f5f4f0"
    colors=(["#4a4142","#6e6664","#a19b96","#d9d5ca","#f0ece5"] if theme=="dark"
            else ["#c4bdb8","#a9a09b","#7c7773","#4f4b49","#252420"])
    # The original static frame, wire enclosure, caption, CTA and shadow remain.
    base=raster(re.sub(r'<text[^>]+font-size="10\.7"[^>]*>.*?</text>',"",source),bg)
    return [draw_glyphs(base,pyramid_points(.71+2*math.pi*i/64,colors),
                        origin=(620,10),size=(290,190),fontsize=10.7,anchor="ls")
            for i in range(64)]

def save(frames: list[Image.Image], target: Path, delay_ms: int) -> None:
    """Use a consistent global palette; frame-delta compression reduces weight."""
    # Sample static lettering and several motion states to make a fixed palette.
    sample = Image.new("RGB", (frames[0].width, frames[0].height*4))
    for j,i in enumerate((0,len(frames)//4,len(frames)//2,3*len(frames)//4)):
        sample.paste(frames[i], (0,j*frames[0].height))
    palette = sample.quantize(colors=128, method=Image.Quantize.MEDIANCUT)
    encoded = [f.quantize(palette=palette,dither=Image.Dither.NONE) for f in frames]
    encoded[0].save(target,save_all=True,append_images=encoded[1:],
                    duration=delay_ms,loop=0,optimize=True,disposal=1)

def main() -> None:
    for theme in ("dark","light"):
        save(bat_frames(theme),ASSETS / f"los33r-nocturne-{theme}.gif",60)
        save(pyramid_frames(theme),ASSETS / f"self-link-{theme}.gif",70)

if __name__ == "__main__":
    main()

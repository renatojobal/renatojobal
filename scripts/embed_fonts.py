#!/usr/bin/env python3
"""Embed subsetted Archivo and IBM Plex Sans into every SVG in ../assets.

GitHub shows README images through a proxy that blocks web fonts, so each SVG
carries its own fonts as base64 WOFF2, cut down to the characters it uses.

Usage: python3 scripts/embed_fonts.py <Archivo[wdth,wght].ttf> <IBMPlexSans[wdth,wght].ttf>
Needs: pip install fonttools brotli
"""
import base64, io, re, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset

ASSETS = Path(__file__).resolve().parent.parent / "assets"
TEXT = re.compile(r'<text[^>]*font-family="([^",]+)[^"]*"[^>]*font-weight="(\d+)"[^>]*>(.*?)</text>', re.S)
STYLE = re.compile(r"<style>@font-face.*?</style>", re.S)


def woff2(src, weight, chars):
    font = TTFont(src, recalcTimestamp=False)
    if "fvar" in font:
        axes = {a.axisTag for a in font["fvar"].axes}
        loc = {"wght": weight}
        if "wdth" in axes:
            loc["wdth"] = 100
        font = instantiateVariableFont(font, loc)
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["kern", "liga"]
    sub = subset.Subsetter(opts)
    sub.populate(text=chars)
    sub.subset(font)
    buf = io.BytesIO()
    font.flavor = "woff2"
    font.recalcTimestamp = False
    font.save(buf)
    return base64.b64encode(buf.getvalue()).decode()


def main(archivo, plex):
    sources = {"Archivo": archivo, "IBM Plex Sans": plex}
    for svg in sorted(ASSETS.glob("*.svg")):
        doc = STYLE.sub("", svg.read_text())
        used = {}
        for family, weight, text in TEXT.findall(doc):
            used.setdefault((family.strip(), int(weight)), set()).update(text)
        faces = []
        for (family, weight), chars in sorted(used.items()):
            data = woff2(sources[family], weight, "".join(chars) + "0123456789")
            faces.append(f"@font-face{{font-family:'{family}';font-weight:{weight};src:url(data:font/woff2;base64,{data}) format('woff2')}}")
        if faces:
            style = "<style>" + "".join(faces) + "</style>"
            doc = doc.replace("<defs>", "<defs>" + style, 1) if "<defs>" in doc else re.sub(r"(<svg[^>]*>)", r"\1<defs>" + style + "</defs>", doc, count=1)
        svg.write_text(doc)
        print(f"{svg.name}: {len(faces)} faces, {len(doc) // 1024} KB")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])

"""Cuts Geist down to the letters Atelier writes on pictures.

    python3 scripts/font.py Geist.ttf out.ttf

`core/geist.blood` holds the result as base64. Needs fonttools. Geist is under the SIL Open Font
License; see core/Geist-OFL.txt.
"""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

src, out = sys.argv[1:3]
font = TTFont(src)
if "fvar" in font:
    font = instancer.instantiateVariableFont(font, {"wght": 600})
o = subset.Options()
o.layout_features, o.hinting, o.notdef_outline, o.legacy_kern = [], False, True, False
o.drop_tables += ["GSUB", "GPOS", "GDEF", "STAT", "DSIG", "name", "post", "OS/2", "gasp", "meta", "prep", "fpgm", "cvt "]
keep = [*range(32, 127), *range(0xA0, 0x180), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026,
        0x20AC, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212]
s = subset.Subsetter(o)
s.populate(unicodes=keep)
s.subset(font)
font.save(out)

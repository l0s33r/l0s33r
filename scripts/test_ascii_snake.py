import re
import unittest
import xml.etree.ElementTree as ET
from ascii_snake import NS, restyle

FIXTURE = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -32 880 192">
<style>:root{--ce:#fff;--cs:red;--c1:green}.c{fill:var(--ce);animation:none 2000ms linear infinite}@keyframes c0{50%{fill:var(--c1)}51%,100%{fill:var(--ce)}}.c.c0{fill:var(--c1);animation-name:c0}.s{animation:none 2000ms linear infinite}@keyframes s0{0%{transform:translate(0px,-16px)}100%{transform:translate(0px,0px)}}.s.s0{animation-name:s0}</style>
<rect class="c" x="2" y="2" rx="2"/><rect class="c c0" x="18" y="2" rx="2"/>
<rect class="s s0" x=".8" y=".8" width="14.4" height="14.4"/><rect class="u u0" x="0" y="144" width="20" height="12"/>
</svg>"""


class AsciiSnakeTests(unittest.TestCase):
    def test_glyphs_and_animation(self):
        for theme in ("light", "dark"):
            root = ET.fromstring(restyle(FIXTURE, theme))
            text = root.findall(f".//{{{NS}}}text")
            self.assertEqual([t.text for t in text if t.get("class")], ["+", "@"])
            self.assertEqual(sum(t.text == "." for t in text), 1)
            self.assertTrue(any("001 ACTIVE DAYS" in t.text for t in text))
            style = root.find(f"{{{NS}}}style").text
            keyframes = re.findall(r"@keyframes .*?(?=\.c\.c0|\.s\.s0)", self.fixture_style(), re.S)
            for keyframe in keyframes:
                self.assertIn(keyframe, style)
            self.assertIn("prefers-reduced-motion", style)
            self.assertFalse(root.findall(f".//{{{NS}}}script"))

    @staticmethod
    def fixture_style():
        return ET.fromstring(FIXTURE).find(f"{{{NS}}}style").text

    def test_rejects_invalid_upstream(self):
        with self.assertRaises(ValueError):
            restyle('<svg xmlns="http://www.w3.org/2000/svg"/>', "dark")


if __name__ == "__main__":
    unittest.main()

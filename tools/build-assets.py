# Regenerates app/assets.js (blank template PDFs + font as base64),
# so index.html also works when opened with a double click, without a server.
# Usage: python tools/build-assets.py
import base64, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
files = {
    "large": root / "reference" / "large-blank.pdf",
    "small": root / "reference" / "small-blank.pdf",
    "font": root / "app" / "ZapfChancery-Roman.otf",
}
out = ["window.ASSETS = {"]
for key, path in files.items():
    out.append(f'  {key}: "{base64.b64encode(path.read_bytes()).decode()}",')
out.append("};")
(root / "app" / "assets.js").write_text("\n".join(out), encoding="utf-8")
print("ok:", root / "app" / "assets.js")

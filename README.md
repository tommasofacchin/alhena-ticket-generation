# Alhena Genesa Tags

To use it: open `app/index.html` with a double click (Chrome or Edge). It also works offline.

1. Choose the format: Large (6 per sheet) or Small (24 per sheet).
2. Type the stone name: it is turned into capitals automatically.
3. Type the description.
4. The text size adapts automatically to the length of the text (it can also be set by hand).
5. Press "Print" (landscape A4, 100% scale) or "Download PDF".

## Structure
- `app/` the program (page, layout, ITC Zapf Chancery Roman font, libraries)
- `reference/` the reference PDFs and the blank templates
- `tools/build-assets.py` regenerates `app/assets.js` when the templates or the font change

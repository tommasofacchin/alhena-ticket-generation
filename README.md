# Alhena Genesa Tags

To use it: open `app/index.html` with a double click (Chrome or Edge). It also works offline.

1. Choose the format: Large (6 per sheet) or Small (24 per sheet).
2. Type the text exactly as it should be printed, with the stone name in capitals (e.g. "AQUAMARINE works on...").
3. The text size adapts automatically to the length of the text.
4. Press "Print" (landscape A4, 100% scale) or "Download PDF".

## Structure
- `app/` the program (page, layout, ITC Zapf Chancery Roman font, libraries)
- `reference/` the reference PDFs and the blank templates
- `tools/build-assets.py` regenerates `app/assets.js` when the templates or the font change

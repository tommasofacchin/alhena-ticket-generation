// Builds the sheet of tags: lays out the text and draws it on top of the
// blank template PDF. Used by the page (browser) and by tests (node).
(function (root) {
  // Sizes in PDF points (landscape A4, 841.89 x 595.28), measured from the reference PDFs.
  const FORMATS = {
    large: {
      label: "Large",
      columns: 3, rows: 2,
      cellWidth: 252.55, cellHeight: 255.55,
      centerX: 129,        // text center, from the cell's left edge
      centerY: 103.6,      // text block center, from the cell's top edge
      maxWidth: 160,       // maximum width of a line
      maxHeight: 130,      // maximum height of the text block
      size: 14,            // font size used in the references
      maxSize: 18,         // short texts grow up to this size
      nameOnOwnLine: false,
    },
    small: {
      label: "Small",
      columns: 6, rows: 4,
      cellWidth: 140.315, cellHeight: 148.82,
      centerX: 70.15,
      centerY: 69.3,
      maxWidth: 100,
      maxHeight: 80,
      size: 10,
      maxSize: 13,
      nameOnOwnLine: true,
    },
  };
  const LINE_HEIGHT = 1.2;     // 16.8/14 and 12/10 in the references
  const MIN_SIZE = 5;
  const COLOR = [35 / 255, 31 / 255, 32 / 255]; // #231F20, as in the references

  function words(text) {
    return text.split(/\s+/).filter(Boolean);
  }

  // Wraps the paragraphs into lines that fit the given width.
  function wrap(paragraphs, width, measure) {
    const lines = [];
    for (const p of paragraphs) {
      let line = "";
      for (const w of p) {
        const attempt = line ? line + " " + w : w;
        if (!line || measure(attempt) <= width) line = attempt;
        else { lines.push(line); line = w; }
      }
      if (line) lines.push(line);
    }
    return lines;
  }

  // Works out lines and font size: starts from the maximum size and shrinks
  // until the text fits the tag (short text = big font).
  function layout(name, description, format, nameOnOwnLine, widthOf, fixedSize) {
    const f = FORMATS[format];
    const nameWords = words(name.toLocaleUpperCase());
    const descParagraphs = description.split(/\n+/).map(words).filter((p) => p.length);

    let paragraphs;
    if (nameOnOwnLine || !nameWords.length) {
      paragraphs = [nameWords, ...descParagraphs].filter((p) => p.length);
    } else {
      const [first = [], ...rest] = descParagraphs;
      paragraphs = [[...nameWords, ...first], ...rest];
    }

    let size = fixedSize || f.maxSize;
    for (;;) {
      const measure = (t) => widthOf(t, size);
      const lines = wrap(paragraphs, f.maxWidth, measure);
      const height = lines.length * size * LINE_HEIGHT;
      const widest = Math.max(0, ...lines.map(measure));
      const fits = height <= f.maxHeight && widest <= f.maxWidth;
      if (fits || fixedSize || size <= MIN_SIZE) {
        return { lines, size, tooLong: !fits };
      }
      size = Math.round((size - 0.25) * 100) / 100;
    }
  }

  // Creates the final PDF: blank template + the text repeated on every tag.
  async function createPdf({ PDFLib, fontkit, templateBytes, fontBytes, format, name, description, nameOnOwnLine, fixedSize }) {
    const f = FORMATS[format];
    const doc = await PDFLib.PDFDocument.load(templateBytes);
    doc.registerFontkit(fontkit);
    const font = await doc.embedFont(fontBytes, { subset: false });
    const page = doc.getPage(0);
    const pageHeight = page.getHeight();

    const result = layout(name, description, format, nameOnOwnLine,
      (t, s) => font.widthOfTextAtSize(t, s), fixedSize);
    const lh = result.size * LINE_HEIGHT;
    const n = result.lines.length;

    for (let r = 0; r < f.rows; r++) {
      for (let c = 0; c < f.columns; c++) {
        const cx = c * f.cellWidth + f.centerX;
        const cy = r * f.cellHeight + f.centerY;
        result.lines.forEach((line, i) => {
          const baseline = cy + 0.3 * result.size + (i - (n - 1) / 2) * lh;
          const w = font.widthOfTextAtSize(line, result.size);
          page.drawText(line, {
            x: cx - w / 2,
            y: pageHeight - baseline,
            size: result.size,
            font,
            color: PDFLib.rgb(...COLOR),
          });
        });
      }
    }
    doc.setTitle(`Tags ${name}`.trim());
    const bytes = await doc.save();
    return { bytes, layout: result };
  }

  const api = { FORMATS, MIN_SIZE, layout, createPdf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Tags = api;
})(typeof window !== "undefined" ? window : globalThis);

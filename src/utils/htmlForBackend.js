/**
 * Backend HTML sanitizers often strip style="" attributes, which removes
 * TinyMCE color spans like: <span style="color: #e03e2d;">text</span>
 * and paragraph alignments like <p style="text-align: center;">.
 *
 * Convert colors to <font color="#e03e2d">text</font> and ensure align="center|right|justify|left"
 * attributes exist so sanitizers and browsers always keep text color and alignment.
 */
export function prepareHtmlForBackend(html = "") {
  if (!html || typeof html !== "string") return html;

  // 1. <span style="...color: #abc...">...</span>  ->  <font color="#abc">...</font>
  let next = html.replace(
    /<span\b([^>]*?)\sstyle=(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/span>/gi,
    (match, before, _q, style, after, inner) => {
      const colorMatch = style.match(/(?:^|;)\s*color\s*:\s*([^;]+)/i);
      if (!colorMatch) return match;

      const color = colorMatch[1].trim();
      return `<font color="${color}">${inner}</font>`;
    },
  );

  // Handle nested / repeated spans in multiple passes
  if (next !== html && /<span\b[^>]*style=/i.test(next)) {
    next = prepareHtmlForBackend(next);
  }

  // 2. Ensure align="center|right|justify|left" attribute exists if style="text-align: ..." is present
  next = next.replace(
    /<(p|h[1-6]|div|table|td|th)\b([^>]*?)\sstyle=(["'])(.*?)\3([^>]*)>/gi,
    (match, tag, before, _q, style, after) => {
      const alignMatch = style.match(
        /(?:^|;)\s*text-align\s*:\s*(left|center|right|justify)/i,
      );
      if (alignMatch) {
        const alignVal = alignMatch[1].toLowerCase();
        if (!/align=/i.test(before + after)) {
          return `<${tag}${before} align="${alignVal}" style="${style}"${after}>`;
        }
      }
      return match;
    },
  );

  return next;
}

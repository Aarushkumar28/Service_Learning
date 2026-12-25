// story: e01s04
// story: e02s03
export interface WorksheetHeader {
  name?: boolean;
  date?: boolean;
  className?: boolean;
}

const HEADER_STYLES = `
.worksheet-header { display: flex; flex-wrap: wrap; gap: 1em; margin-bottom: 1em; }
.worksheet-header-field { white-space: nowrap; }
.worksheet-header-line { display: inline-block; width: 5em; border-bottom: 1px solid; }
`;

function renderHeader(header: WorksheetHeader): string {
  const labels = [header.name && 'Name', header.date && 'Date', header.className && 'Class'];
  const fields = labels.filter(Boolean).map((label) =>
    `<span class="worksheet-header-field">${label}: <span class="worksheet-header-line"></span></span>`,
  );
  return fields.length ? `<header class="worksheet-header">${fields.join('')}</header>` : '';
}

function extractBody(html: string): string {
  const match = html.match(/<body>([\s\S]*?)<\/body>/i);
  return match ? match[1] : html;
}

function extractStyles(html: string): string {
  const match = html.match(/<style>([\s\S]*?)<\/style>/i);
  return match ? match[1] : '';
}

/**
 * Combines multiple already-rendered worksheet documents into one printable
 * HTML document, with each worksheet on its own page.
 */
export function renderMultipleVersionsHtml(
  pages: string[],
  title: string = 'Worksheets',
  header: WorksheetHeader = {},
): string {
  const headerHtml = renderHeader(header);
  const styles = pages
    .map(extractStyles)
    .filter(Boolean)
    .join('\n');

  const bodies = pages
    .map(
      (html) => `
<section style="page-break-after: always;">
${headerHtml}${extractBody(html)}
</section>`,
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
${styles}${headerHtml ? HEADER_STYLES : ''}
@page { margin: 12mm; }
</style>
</head>
<body>
${bodies}
</body>
</html>
`;
}

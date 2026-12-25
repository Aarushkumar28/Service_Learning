// story: e02s06
import React from 'react';

const FRAME_STYLE: React.CSSProperties = { flex: 1, width: '100%', minHeight: 0, border: 0 };

export function WorksheetPreview({ html }: { html: string }): React.JSX.Element {
  if (!html.trim()) return <p>No worksheet to preview.</p>;

  const contentPolicy = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:">';
  const document = /<head[^>]*>/i.test(html)
    ? html.replace(/<head[^>]*>/i, (head) => head + contentPolicy)
    : contentPolicy + html;

  return (
    <iframe title="Worksheet preview" sandbox="" srcDoc={document} style={FRAME_STYLE} />
  );
}

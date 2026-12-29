import React from "react";
import HighlightBlock from "../common/HighlightBlock";

const highlightPattern =
  /<aside\b(?=[^>]*\bdata-highlight-block(?:\s*=\s*(?:"true"|'true'|true))?)[^>]*>([\s\S]*?)<\/aside>/gi;

const contentBlocks = (content) => {
  // The editor saves footnotes as a heading followed by a list.
  content = content.replace(
    /(<h[2-4]\b[^>]*>\s*(?:<(?:strong|b)>)?(?:Kaynakça|Dipnotlar?)\s*:?\s*(?:<\/(?:strong|b)>)?<\/h[2-4]>\s*)<(ol|ul)\b/giu,
    '$1<$2 class="blog-notes"',
  );
  const blocks = [];
  let cursor = 0;
  let match;

  while ((match = highlightPattern.exec(content))) {
    if (match.index > cursor) {
      blocks.push({ type: "content", html: content.slice(cursor, match.index) });
    }
    blocks.push({ type: "highlight", html: match[1] });
    cursor = match.index + match[0].length;
  }

  if (cursor < content.length) {
    blocks.push({ type: "content", html: content.slice(cursor) });
  }

  return blocks.length ? blocks : [{ type: "content", html: content }];
};

export default function BlogContent({ content = "" }) {
  return (
    <div className="blog-content text-[#4b4443] text-base md:text-[17px] leading-[1.75] font-normal">
      {contentBlocks(content).map((block, index) =>
        block.type === "highlight" ? (
          <HighlightBlock
            key={`highlight-${index}`}
            html={block.html}
            className="my-8 md:my-10"
          />
        ) : block.html.trim() ? (
          <div
            key={`content-${index}`}
            className="blog-rich-text"
            dangerouslySetInnerHTML={{ __html: block.html }}
          />
        ) : null,
      )}
    </div>
  );
}

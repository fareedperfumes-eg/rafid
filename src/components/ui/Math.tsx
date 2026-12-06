import katex from "katex";

interface MathProps {
  latex: string;
  display?: boolean;
  className?: string;
}

/**
 * KaTeX rendered on the server at build time: the exported HTML carries the maths,
 * so the page needs no runtime typesetting library.
 */
export function Math({ latex, display = false, className = "" }: MathProps) {
  const html = katex.renderToString(latex, {
    displayMode: display,
    throwOnError: false,
    output: "html",
    strict: false,
  });
  return (
    <span
      className={`${display ? "block" : "inline-block"} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

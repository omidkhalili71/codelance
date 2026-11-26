"use client";

import { codeLength, codeLines, type Token, type TokenKind } from "./code-sample";
import { useTypedCharCount } from "./use-typed-char-count";

const tokenClass: Record<TokenKind, string> = {
  comment: "text-code-comment italic",
  function: "text-code-function",
  keyword: "text-code-keyword",
  number: "text-code-number",
  plain: "text-foreground",
  string: "text-code-string",
};

function lineLength(line: Token[]) {
  return line.reduce((sum, token) => sum + token.text.length, 0);
}

// Cuts the token stream at the typed character, so every line keeps its own
// row and the card does not grow while the code is written.
function typedLines(lines: Token[][], typed: number): Token[][] {
  let budget = typed;

  return lines.map((line) => {
    const visible: Token[] = [];
    for (const token of line) {
      if (budget <= 0) break;
      const text = token.text.slice(0, budget);
      budget -= text.length;
      visible.push({ kind: token.kind, text });
    }
    return visible;
  });
}

function caretLineIndex(lines: Token[][], typed: number) {
  let left = typed;
  for (let index = 0; index < lines.length; index += 1) {
    const length = lineLength(lines[index]);
    if (left <= length) return index;
    left -= length;
  }
  return lines.length - 1;
}

const plainCode = codeLines
  .map((line) => line.map((token) => token.text).join(""))
  .join("\n");

export function CodeCard() {
  const typed = useTypedCharCount(codeLength);
  const caretIndex = caretLineIndex(codeLines, typed);

  return (
    <div className="overflow-hidden rounded-3xl border border-hairline bg-code-surface shadow-[0_30px_80px_-40px_var(--accent-soft)]">
      <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
        <span aria-hidden className="size-3 rounded-full bg-dot-close" />
        <span aria-hidden className="size-3 rounded-full bg-dot-minimize" />
        <span aria-hidden className="size-3 rounded-full bg-dot-maximize" />
        <span aria-hidden className="ms-3 text-xs text-muted">
          codelance.ts
        </span>
      </div>

      {/* Code stays left-to-right in both locales. */}
      <pre
        aria-hidden
        dir="ltr"
        className="overflow-x-auto p-5 font-mono text-[13px] leading-6"
      >
        {typedLines(codeLines, typed).map((line, index) => (
          <span key={index} className="block min-h-6">
            {line.map((token, tokenIndex) => (
              <span key={tokenIndex} className={tokenClass[token.kind]}>
                {token.text}
              </span>
            ))}
            {index === caretIndex ? (
              <span className="inline-block h-[1.05em] w-px -mb-[0.15em] animate-caret-blink bg-accent motion-reduce:animate-none" />
            ) : null}
          </span>
        ))}
      </pre>

      <pre dir="ltr" className="sr-only">
        {plainCode}
      </pre>
    </div>
  );
}

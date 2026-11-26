export type TokenKind =
  | "comment"
  | "function"
  | "keyword"
  | "number"
  | "plain"
  | "string";

export type Token = { kind: TokenKind; text: string };

// Hand-tokenized instead of pulling in a syntax highlighter: the snippet is
// fixed, so a dependency would only add bundle size.
export const codeLines: Token[][] = [
  [{ kind: "comment", text: "// codelance — front-end developer" }],
  [],
  [
    { kind: "keyword", text: "const " },
    { kind: "plain", text: "stack = [" },
    { kind: "string", text: '"Next.js"' },
    { kind: "plain", text: ", " },
    { kind: "string", text: '"TypeScript"' },
    { kind: "plain", text: ", " },
    { kind: "string", text: '"Tailwind"' },
    { kind: "plain", text: "];" },
  ],
  [],
  [
    { kind: "keyword", text: "export function " },
    { kind: "function", text: "buildProject" },
    { kind: "plain", text: "(brief: Brief): Project {" },
  ],
  [
    { kind: "plain", text: "  return { " },
    { kind: "plain", text: "...brief, " },
    { kind: "plain", text: "stack, " },
    { kind: "plain", text: "shipped: " },
    { kind: "number", text: "true" },
    { kind: "plain", text: " };" },
  ],
  [{ kind: "plain", text: "}" }],
];

export const codeLength = codeLines.reduce(
  (total, line) =>
    total + line.reduce((sum, token) => sum + token.text.length, 0),
  0,
);

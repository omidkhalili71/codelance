import { readFile } from "node:fs/promises";
import path from "node:path";

import { deepSeek } from "@ai-sdk/deepseek";

/** Switching provider or model is a one-line change here and nowhere else. */
export const chatModel = deepSeek("deepseek-chat");

/** A portfolio answer is a paragraph, not an essay, and this caps the spend. */
export const chatMaxOutputTokens = 500;

const knowledgePath = path.join(process.cwd(), "content", "about-me.md");

/**
 * Read per request instead of at build time: the twin must answer from the
 * latest notes, and the file never reaches the client bundle.
 */
export function readKnowledge() {
  return readFile(knowledgePath, "utf8");
}

export function chatIsConfigured() {
  return Boolean(process.env.DEEPSEEK_API_KEY);
}

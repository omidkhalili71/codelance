import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { codeLength, codeLines } from "./code-sample";
import { CodeCard } from "./code-card";
import { stubMatchMedia } from "./match-media-stub";

const fullCode = codeLines.map((line) => line.map((t) => t.text).join("")).join("\n");
const typedText = () =>
  document.querySelector("pre[aria-hidden]")?.textContent ?? "";
const lineCount = () =>
  document.querySelectorAll("pre[aria-hidden] > span").length;

describe("CodeCard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the finished code without typing when motion is reduced", () => {
    stubMatchMedia(true);
    render(<CodeCard />);

    expect(typedText()).toBe(fullCode.replace(/\n/g, ""));
  });

  it("types the code out character by character", () => {
    stubMatchMedia(false);
    render(<CodeCard />);

    expect(typedText()).toBe("");

    act(() => {
      vi.advanceTimersByTime(24 * 20);
    });
    expect(typedText()).toBe(fullCode.replace(/\n/g, "").slice(0, 20));

    act(() => {
      vi.advanceTimersByTime(24 * codeLength);
    });
    expect(typedText()).toBe(fullCode.replace(/\n/g, ""));
  });

  it("stops typing when reduced motion turns on", () => {
    const media = stubMatchMedia(false);
    render(<CodeCard />);

    act(() => {
      vi.advanceTimersByTime(24 * 12);
    });
    expect(typedText().length).toBe(12);

    act(() => {
      media.changeTo(true);
    });
    expect(typedText()).toBe(fullCode.replace(/\n/g, ""));

    act(() => {
      vi.advanceTimersByTime(24 * 50);
    });
    expect(typedText()).toBe(fullCode.replace(/\n/g, ""));
  });

  it("keeps every line in the layout while typing", () => {
    stubMatchMedia(false);
    render(<CodeCard />);

    expect(lineCount()).toBe(codeLines.length);

    act(() => {
      vi.advanceTimersByTime(24 * 30);
    });
    expect(lineCount()).toBe(codeLines.length);
  });

  it("exposes the whole snippet to assistive technology", () => {
    stubMatchMedia(false);
    render(<CodeCard />);

    expect(document.querySelector("pre.sr-only")?.textContent).toBe(fullCode);
  });
});

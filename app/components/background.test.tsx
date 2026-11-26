import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Background } from "./background";
import { stubMatchMedia } from "./match-media-stub";

function layers() {
  const grid = document.querySelector<HTMLDivElement>(".grid-lines")!;
  return {
    grid,
    spotlight: document.querySelector<HTMLDivElement>(".grid-spotlight")!,
    wrapper: grid.parentElement!,
  };
}

async function movePointer(x: number, y: number) {
  window.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y }));
  // The handler defers its writes to an animation frame.
  await new Promise((resolve) => setTimeout(resolve, 20));
}

describe("Background", () => {
  it("stacks a faint grid under a masked spotlight copy", () => {
    stubMatchMedia(false);
    render(<Background />);

    const { wrapper, grid, spotlight } = layers();
    expect(wrapper.getAttribute("aria-hidden")).toBe("true");
    expect(wrapper.className).toContain("pointer-events-none");
    expect(wrapper.className).toContain("-z-10");
    expect(wrapper.children).toHaveLength(2);
    expect(grid.nextElementSibling).toBe(spotlight);
  });

  it("moves the spotlight through custom properties only", async () => {
    stubMatchMedia(false);
    render(<Background />);

    const before = layers().spotlight;
    await movePointer(120, 340);

    expect(before.style.getPropertyValue("--x")).toBe("120px");
    expect(before.style.getPropertyValue("--y")).toBe("340px");
    expect(before.style.opacity).toBe("1");

    await movePointer(800, 20);
    expect(layers().spotlight).toBe(before);
    expect(before.style.getPropertyValue("--x")).toBe("800px");
  });

  it("stays hidden when reduced motion is preferred", async () => {
    stubMatchMedia(true);
    render(<Background />);

    await movePointer(300, 300);

    const { spotlight } = layers();
    expect(spotlight.style.opacity).toBe("");
    expect(spotlight.style.getPropertyValue("--x")).toBe("");
  });

  it("drops the pointer listener when unmounted", async () => {
    stubMatchMedia(false);
    const view = render(<Background />);
    const { spotlight } = layers();

    view.unmount();
    await movePointer(500, 500);

    expect(spotlight.style.getPropertyValue("--x")).toBe("");
  });
});

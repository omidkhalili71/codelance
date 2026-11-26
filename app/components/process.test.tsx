import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { processSteps } from "./process-data";
import { Process } from "./process";

function renderProcess(locale: "en" | "fa") {
  const messages = locale === "en" ? enMessages : faMessages;
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Process />
    </NextIntlClientProvider>,
  );
}

describe("Process", () => {
  it("numbers every step and translates its copy", () => {
    renderProcess("en");

    expect(screen.getAllByRole("listitem")).toHaveLength(processSteps.length);

    processSteps.forEach((slug, index) => {
      const copy = enMessages.process[slug];
      expect(screen.getByText(new Intl.NumberFormat("en").format(index + 1))).toBeTruthy();
      expect(
        screen.getByRole("heading", { level: 3, name: copy.title }),
      ).toBeTruthy();
      expect(screen.getByText(copy.description)).toBeTruthy();
    });
  });

  it("uses Persian numerals for the markers", () => {
    renderProcess("fa");

    expect(screen.getByText("۱")).toBeTruthy();
    expect(screen.getByText("۴")).toBeTruthy();
    expect(screen.queryByText("1")).toBeNull();
  });

  it("draws a connector between steps but not after the last one", () => {
    renderProcess("en");

    const rails = screen
      .getAllByRole("listitem")
      .map((item) => item.querySelectorAll("span[aria-hidden]").length);
    expect(rails).toEqual([1, 1, 1, 0]);
  });

  it("exposes the section as the #process anchor target", () => {
    renderProcess("en");

    const section = document.getElementById("process");
    expect(section?.querySelector("h2")?.textContent).toBe(enMessages.process.title);
    expect(section?.querySelector("p")?.textContent).toBe(enMessages.process.subtitle);
  });
});

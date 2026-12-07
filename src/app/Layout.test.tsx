import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LOCALE_KEY, LocaleProvider } from "../i18n";
import { Layout } from "./Layout";

const renderLayout = () =>
  render(
    <LocaleProvider>
      <Layout>
        <p>content</p>
      </Layout>
    </LocaleProvider>,
  );

describe("Layout", () => {
  it("speaks Macedonian by default", () => {
    renderLayout();
    expect(screen.getByText("Поддржано од")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("mk");
  });

  it("switches to English and remembers the choice", async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole("button", { name: "EN" }));
    expect(screen.getByText("Supported by")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
    expect(localStorage.getItem(LOCALE_KEY)).toBe("en");
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute("aria-pressed", "true");
  });

  it("starts in the language chosen last time", () => {
    localStorage.setItem(LOCALE_KEY, "en");
    renderLayout();
    expect(screen.getByText("Supported by")).toBeInTheDocument();
  });

  it("links to the sponsor", () => {
    renderLayout();
    expect(screen.getByRole("link", { name: "Little Dinos" })).toHaveAttribute(
      "href",
      "https://littledinos.mk/",
    );
  });
});

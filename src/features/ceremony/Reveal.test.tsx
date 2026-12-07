import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../../app/App";
import { cutPie, slice } from "../../test/ceremonyFlow";

afterEach(() => vi.restoreAllMocks());

describe("finding the coin", () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  it("searches for a moment once every slice is handed out, then names the winner", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);
    await cutPie(user, { coinSlice: 1 });
    await user.click(slice(1)); // Марија
    await user.click(slice(2)); // Петар, coin
    expect(screen.getByRole("heading", { name: "Се бара паричето…" })).toBeVisible();
    expect(screen.queryByTestId("coin")).not.toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(screen.getByRole("heading", { level: 2, name: "Паричето е кај Петар!" })).toBeVisible();
    expect(screen.getByTestId("coin")).toBeInTheDocument();
  });

  it("announces luck for the household when the coin is in a traditional slice", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);
    await cutPie(user, { guests: ["Марија"], god: true, coinSlice: 1 });
    await user.click(slice(2)); // За Бога, coin
    await user.click(slice(1)); // Марија
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(
      screen.getByRole("heading", { level: 2, name: "Паричето е во парчето „За Бога“!" }),
    ).toBeVisible();
    expect(screen.getByText(/Среќа и берекет за целиот дом во \d{4}\./)).toBeVisible();
  });

  it("bakes another pie for the same table", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);
    await cutPie(user, { guests: ["Марија"] });
    await user.click(slice(1));
    await act(() => vi.advanceTimersByTimeAsync(3000));
    await user.click(screen.getByRole("button", { name: "Нова пита" }));
    expect(screen.getByRole("list", { name: "Кој е на маса?" })).toHaveTextContent("Марија");
    expect(screen.getByRole("button", { name: "Исечи ја питата" })).toBeEnabled();
  });
});

describe("sharing the result", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    stubCanvasAndImages();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  async function revealWithOneGuest() {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App />);
    await cutPie(user, { guests: ["Марија"] });
    await user.click(slice(1));
    await act(() => vi.advanceTimersByTimeAsync(3000));
    return user;
  }

  it("shares the result card as an image where the device can", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, canShare: () => true, share });
    const user = await revealWithOneGuest();
    await user.click(screen.getByRole("button", { name: "Сподели" }));
    await vi.waitFor(() => expect(share).toHaveBeenCalledOnce());
    const [{ files, text }] = share.mock.calls[0]!;
    expect(files[0]).toBeInstanceOf(File);
    expect(files[0].type).toBe("image/png");
    expect(text).toContain("Паричето е кај Марија!");
  });

  it("offers to save the image where sharing files is not supported", async () => {
    const created = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:card");
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const clicked = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const user = await revealWithOneGuest();
    expect(screen.queryByRole("button", { name: "Сподели" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Зачувај слика" }));
    await vi.waitFor(() => expect(clicked).toHaveBeenCalledOnce());
    expect(created).toHaveBeenCalledWith(expect.any(Blob));
  });
});

/** jsdom has no canvas or image loading; stand in for both. */
function stubCanvasAndImages() {
  const context = new Proxy(
    {},
    {
      get: (_, key) =>
        key === "measureText"
          ? (text: string) => ({ width: text.length * 10 })
          : key === "createPattern" || key.toString().startsWith("create")
            ? () => ({ addColorStop() {}, setTransform() {} })
            : () => {},
      set: () => true,
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) =>
    callback(new Blob(["png"], { type: "image/png" })),
  );
  vi.stubGlobal(
    "Image",
    class {
      onload: (() => void) | null = null;
      set src(_: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
}

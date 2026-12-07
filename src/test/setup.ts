import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Confetti draws on a real canvas, which jsdom lacks.
vi.mock("canvas-confetti", () => ({ default: vi.fn() }));

afterEach(() => {
  cleanup();
  localStorage.clear();
});

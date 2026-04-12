import { describe, it, expect } from "vitest";
import { contrastRatio } from "./contrast";
import { tokens } from "./tokens";

describe("modality palette WCAG AA", () => {
  it.each(Object.entries(tokens.modality))(
    "%s meets 4.5:1 fg/bg contrast",
    (_key, palette) => {
      expect(contrastRatio(palette.fg, palette.bg)).toBeGreaterThanOrEqual(4.5);
    },
  );
});

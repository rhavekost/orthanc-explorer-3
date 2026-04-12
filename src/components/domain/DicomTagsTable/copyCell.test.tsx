import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CopyCell } from "./copyCell";

describe("CopyCell", () => {
  it("writes text to clipboard on click and toggles label", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<CopyCell text="hello" />);
    const btn = screen.getByRole("button", { name: /copy value/i });
    await userEvent.click(btn);
    expect(writeText).toHaveBeenCalledWith("hello");
    expect(await screen.findByRole("button", { name: /copied/i })).toBeInTheDocument();
  });
});

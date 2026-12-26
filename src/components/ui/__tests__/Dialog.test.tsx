import { afterEach, describe, expect, it } from "vitest";
import { useState } from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Dialog, DialogContent } from "@/components/ui/Dialog";

// A popup opened from state, with no <DialogTrigger>, like the logout popup.
function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Logout</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Log out">
          <button onClick={() => setOpen(false)}>Cancel</button>
        </DialogContent>
      </Dialog>
    </>
  );
}

describe("Dialog focus", () => {
  afterEach(cleanup);

  it("returns focus to the button that opened it after Escape", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Logout" });

    await user.click(opener);
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it("returns focus to the opener after a button inside closes it", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Logout" });

    await user.click(opener);
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    // Radix moves focus on close in a timeout.
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });
});

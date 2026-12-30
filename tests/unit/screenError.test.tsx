import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { openApp } from "./app.tsx";

test("a screen that breaks says it stopped working, offers to try again, and does not blame the connection", async () => {
  // Stands for a bug in a screen: here, a browser that refuses to read its storage.
  const read = vi.spyOn(Storage.prototype, "getItem").mockImplementation(function (this: Storage) {
    if (this === sessionStorage) throw new Error("refused");
    return null;
  });

  openApp("/register/sent");

  expect(await screen.findByRole("heading", { name: "This screen stopped working" })).toBeInTheDocument();
  expect(screen.getByText("Something went wrong on our side. Try again.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  read.mockRestore();
});

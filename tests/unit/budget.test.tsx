import { fireEvent, render, screen } from "@testing-library/react";
import { http } from "msw";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { openSession } from "../../src/api/session.ts";
import { i18n } from "../../src/i18n/i18n.ts";
import { createQueryClient } from "../../src/queryClient.ts";
import { PaidButton } from "../../src/ui/PendingButton.tsx";
import { defineFixture, respond } from "./api/generated/index.fixtures.ts";
import { problem } from "./api/problem.ts";
import { serve, server } from "./api/server.ts";
import { openApp } from "./app.tsx";
import { deferred } from "./deferred.ts";

beforeEach(async () => {
  // The device of a user in Paris, one hour ahead of the API's UTC in winter.
  vi.stubEnv("TZ", "Europe/Paris");
  await i18n.changeLanguage("en");
  await openSession({ access_token: "a", refresh_token: "r", expires_in: 900 });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

// A test draws nothing: no space between the lines of a name, and no screen size: both the pill of a phone and the card of a desktop are there.
const pill = () => screen.findByRole("link", { name: /used (today|this week)\. Details$/ });

test.each([
  { most: "week", day: 0.1, week: 0.279, pillName: "AI 27% used this week. Details", card: /27% ?Renews on Monday$/ },
  { most: "day", day: 0.8, week: 0.3, pillName: "AI 80% used today. Details", card: /80% ?Renews on Saturday$/ },
])("with a day and a week capped, the pill and the card show the one most used: the $most", async (row) => {
  serve(
    defineFixture("llmBudgetList", {
      items: [
        { period: "day", used_share: row.day, resets_at: "2027-01-02T00:00:00Z" },
        { period: "week", used_share: row.week, resets_at: "2027-01-04T00:00:00Z" },
      ],
    }),
  );

  openApp("/rate");

  expect(await pill()).toHaveAccessibleName(row.pillName);
  expect(screen.getByRole("link", { name: row.card })).toHaveAttribute("href", "/budget");
});

test("the budget screen has one gauge for each capped period, with when it starts again", async () => {
  serve(
    defineFixture("llmBudgetList", {
      items: [
        { period: "day", used_share: 0.1, resets_at: "2027-01-02T00:00:00Z" },
        { period: "week", used_share: 0.29, resets_at: "2027-01-04T00:00:00Z" },
      ],
    }),
  );

  openApp("/budget");

  const day = await screen.findByRole("meter", { name: "AI budget for the day" });
  expect(day).toHaveAttribute("aria-valuenow", "0.1");
  expect(day).toHaveAttribute("aria-valuetext", "10% used today");
  const week = screen.getByRole("meter", { name: "AI budget for the week" });
  expect(week).toHaveAttribute("aria-valuenow", "0.29");
  expect(week).toHaveAttribute("aria-valuetext", "29% used this week");
  expect(
    screen.getByText("It starts again from zero on Saturday, January 2 at 1:00 AM, then every day."),
  ).toBeVisible();
  expect(
    screen.getByText("It starts again from zero on Monday, January 4 at 1:00 AM, then every Monday."),
  ).toBeVisible();
  expect(screen.queryByRole("link", { name: /Details$/ })).not.toBeInTheDocument();
});

test("with nothing capped, no budget is in sight, and its screen says there is no limit", async () => {
  openApp("/budget");

  expect(await screen.findByText("Your AI budget has no limit.")).toBeVisible();
  expect(screen.queryByRole("meter")).not.toBeInTheDocument();
  // Its own screen never has the pill: another one tells whether nothing capped shows nothing.
  fireEvent.click(screen.getByRole("link", { name: "Rate" }));
  expect(await screen.findByRole("link", { name: "Import my history" })).toBeVisible();
  expect(screen.queryByRole("link", { name: /AI/ })).not.toBeInTheDocument();
});

test("a used up budget says so in words, not by its colour alone", async () => {
  serve(
    defineFixture("llmBudgetList", {
      items: [{ period: "week", used_share: 1, resets_at: "2027-01-04T00:00:00Z" }],
    }),
  );

  openApp("/budget");

  expect(await screen.findByRole("meter")).toHaveAttribute("aria-valuetext", "100% used this week");
  expect(screen.getByText("Your budget is used up.")).toBeVisible();
});

test("with both periods used up, the card names the day of the one that starts again last", async () => {
  serve(
    defineFixture("llmBudgetList", {
      items: [
        { period: "day", used_share: 1, resets_at: "2027-01-02T00:00:00Z" },
        { period: "week", used_share: 1, resets_at: "2027-01-04T00:00:00Z" },
      ],
    }),
  );

  openApp("/rate");

  expect(await screen.findByRole("link", { name: /^AI budget: 100% ?Renews on Monday$/ })).toBeVisible();
});

test("a budget that cannot be read leaves the rest of the screen working", async () => {
  serve(defineFixture("llmBudgetList", respond(403, problem(403, "account_inactive"))));

  openApp("/budget");
  // The failure has arrived: only then does the rest of the app tell something.
  await screen.findByRole("alert");
  fireEvent.click(screen.getByRole("link", { name: "Rate" }));

  expect(await screen.findByRole("link", { name: "Import my history" })).toBeVisible();
  expect(screen.queryByRole("link", { name: /AI/ })).not.toBeInTheDocument();
});

test("the budget screen that cannot load says why, and can be asked again", async () => {
  serve(defineFixture("llmBudgetList", respond(403, problem(403, "account_inactive"))));
  openApp("/budget");
  expect(await screen.findByRole("alert")).toHaveTextContent("This account is disabled. Please contact the team.");

  serve(
    defineFixture("llmBudgetList", {
      items: [{ period: "week", used_share: 0.5, resets_at: "2027-01-04T00:00:00Z" }],
    }),
  );
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByRole("meter")).toHaveAttribute("aria-valuetext", "50% used this week");
});

test("while the budget is read, its screen says it is loading, not that there is no limit", async () => {
  const held = deferred();
  server.use(
    http.get("*/api/v1/llm-budgets", async () => {
      await held.promise;
      return Response.json({ items: [] });
    }),
  );

  openApp("/budget");

  expect(await screen.findByRole("status", { name: "Loading" })).toBeVisible();
  expect(screen.queryByText("Your AI budget has no limit.")).not.toBeInTheDocument();
  held.resolve();
  expect(await screen.findByText("Your AI budget has no limit.")).toBeVisible();
});

test("the budget is read again when its screen opens", async () => {
  const week = { period: "week" as const, resets_at: "2027-01-04T00:00:00Z" };
  serve(defineFixture("llmBudgetList", { items: [{ ...week, used_share: 0.1 }] }));
  openApp("/rate");
  await pill();

  serve(defineFixture("llmBudgetList", { items: [{ ...week, used_share: 0.5 }] }));
  fireEvent.click(screen.getByRole("link", { name: /^AI budget/ }));

  await vi.waitFor(() => expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "50% used this week"));
});

test("a later reading that fails leaves the gauges already there", async () => {
  serve(
    defineFixture("llmBudgetList", {
      items: [{ period: "week", used_share: 0.5, resets_at: "2027-01-04T00:00:00Z" }],
    }),
  );
  const queryClient = createQueryClient();
  openApp("/budget", queryClient);
  await screen.findByRole("meter");

  serve(defineFixture("llmBudgetList", respond(403, problem(403, "account_inactive"))));
  // As when the window gets the focus back.
  fireEvent(window, new Event("visibilitychange"));
  await vi.waitFor(() => expect(queryClient.getQueryState(["budget"])?.status).toBe("error"));

  expect(screen.getByRole("meter")).toBeVisible();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("a paid button says that it uses the AI budget, and can be pressed while some is left", () => {
  const press = vi.fn<() => void>();
  render(
    <PaidButton kind="main" isPending={false} renewsAt={null} onClick={press}>
      {"Build my profile"}
    </PaidButton>,
  );

  fireEvent.click(screen.getByRole("button", { name: /^Build my profile ?uses your AI budget$/ }));

  expect(press).toHaveBeenCalledOnce();
});

test.each([
  { language: "en", reason: "Your AI budget is used up. It starts again on Monday, January 4." },
  { language: "fr", reason: "Votre budget IA est épuisé. Il repart de zéro lundi 4 janvier." },
  { language: "es", reason: "Tu presupuesto de IA se ha agotado. Vuelve a cero el lunes, 4 de enero." },
])("with the budget used up, a paid button stays in sight, disabled, with why, in $language", async (row) => {
  await i18n.changeLanguage(row.language);

  render(
    <PaidButton kind="main" isPending={false} renewsAt="2027-01-04T00:00:00Z">
      {"Build my profile"}
    </PaidButton>,
  );

  expect(screen.getByRole("button")).toBeDisabled();
  expect(screen.getByRole("button")).toHaveAccessibleDescription(row.reason);
  expect(screen.getByText(row.reason)).toBeVisible();
});

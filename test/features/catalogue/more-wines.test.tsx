// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { nearScreen, observers, watchIntersections } from "../../intersection";
import { MoreWines } from "@/features/catalogue/components/more-wines";
import type { Filters } from "@/features/catalogue/model/filters";
import type { Wine, WinePage } from "@/features/catalogue/model/wine";
import type { Language } from "@/platform/i18n/language";

watchIntersections();

beforeEach(() => {
  observers.length = 0;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const words = {
  moreWines: "More wines",
  loadingMore: "Loading more wines",
  loadMoreFailed: "Couldn't load more wines.",
  tryAgain: "Try again",
};

function aWine(n: number): Wine {
  return {
    id: `wine-${n}`,
    producer: "Quinta do Crasto",
    name: `Wine ${n}`,
    vintage: null,
    region: null,
    photoUrl: null,
  };
}

type Load = (
  address: string,
  filters: Filters,
  language: Language,
  after: string,
) => Promise<WinePage>;

/** A load whose answers the test gives, each when it chooses. */
function aLoad() {
  const pending: { resolve: (page: WinePage) => void; reject: (error: Error) => void }[] = [];
  const load = vi.fn<Load>(
    () => new Promise<WinePage>((resolve, reject) => pending.push({ resolve, reject })),
  );
  return {
    load,
    /** Answers the oldest call still waiting. */
    answer: async (page: WinePage) => {
      await act(async () => pending.shift()?.resolve(page));
    },
    fail: async () => {
      await act(async () => pending.shift()?.reject(new Error("no answer")));
    },
  };
}

function renderGrid(load: Load, next: string | null = "cursor-1", lang?: string) {
  render(
    <MoreWines
      address="quinta-x"
      filters={{ region: "Douro" }}
      language="en"
      lang={lang}
      next={next}
      load={load}
      words={words}
    >
      {null}
    </MoreWines>,
  );
}

const cards = () => screen.queryAllByRole("link").map((link) => link.textContent);

it("watches for the grid's end from 600px below the screen", () => {
  renderGrid(aLoad().load);

  expect(observers.map(({ options }) => options?.rootMargin)).toEqual(["0px 0px 600px 0px"]);
});

it("loads the next wines near the grid's end, with the filters, the language and the cursor, and appends them", async () => {
  const { load, answer } = aLoad();
  renderGrid(load, "cursor-1", "en");

  act(() => nearScreen());
  expect(load).toHaveBeenCalledWith("quinta-x", { region: "Douro" }, "en", "cursor-1");
  await answer({ wines: [aWine(1), aWine(2)], next: null });

  expect(cards()).toEqual(["Quinta do CrastoWine 1", "Quinta do CrastoWine 2"]);
  expect(screen.getAllByRole("link")[0]?.getAttribute("href")).toBe("/quinta-x/wine-1?lang=en");
});

it("loads nothing while the grid's end is far", () => {
  const { load } = aLoad();
  renderGrid(load);

  act(() => nearScreen(false));

  expect(load).not.toHaveBeenCalled();
});

it("makes one call at a time", async () => {
  const { load, answer } = aLoad();
  renderGrid(load);

  act(() => nearScreen());
  act(() => nearScreen());
  expect(load).toHaveBeenCalledTimes(1);

  await answer({ wines: [aWine(1)], next: null });
  expect(load).toHaveBeenCalledTimes(1);
});

it("loads 24 for each approach: once they're in, it waits for the end's new place to be reported", async () => {
  const { load, answer } = aLoad();
  renderGrid(load);

  act(() => nearScreen());
  await answer({ wines: [aWine(1)], next: "cursor-2" });

  expect(load).toHaveBeenCalledTimes(1);
  expect(observers).toHaveLength(2);
});

it("loads again with the next cursor while the grid's end is still near, until there's none", async () => {
  const { load, answer } = aLoad();
  renderGrid(load);

  act(() => nearScreen());
  await answer({ wines: [aWine(1)], next: "cursor-2" });
  // The new observer's first report: the end is still near.
  act(() => nearScreen());
  expect(load).toHaveBeenLastCalledWith("quinta-x", { region: "Douro" }, "en", "cursor-2");
  await answer({ wines: [aWine(2)], next: null });

  expect(load).toHaveBeenCalledTimes(2);
  expect(cards()).toHaveLength(2);
});

it("waits for the grid's end to come near again once it's gone", async () => {
  const { load, answer } = aLoad();
  renderGrid(load);

  act(() => nearScreen());
  act(() => nearScreen(false));
  await answer({ wines: [aWine(1)], next: "cursor-2" });
  expect(load).toHaveBeenCalledTimes(1);

  act(() => nearScreen());
  expect(load).toHaveBeenLastCalledWith("quinta-x", { region: "Douro" }, "en", "cursor-2");
});

it("loads nothing when the page holds every wine", () => {
  const { load } = aLoad();
  renderGrid(load, null);

  act(() => nearScreen());

  expect(load).not.toHaveBeenCalled();
  expect(observers).toHaveLength(0);
});

it("shows a spinner once a call has taken 300 ms, and not before", async () => {
  vi.useFakeTimers();
  const { load, answer } = aLoad();
  renderGrid(load);

  act(() => nearScreen());
  act(() => vi.advanceTimersByTime(299));
  expect(screen.getByRole("status").textContent).toBe("");
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByRole("status").textContent).toBe("Loading more wines");

  act(() => nearScreen(false));
  await answer({ wines: [aWine(1)], next: "cursor-2" });
  expect(screen.getByRole("status").textContent).toBe("");
});

it("shows no spinner for a call answered within 300 ms", async () => {
  vi.useFakeTimers();
  const { load, answer } = aLoad();
  renderGrid(load);

  act(() => nearScreen());
  act(() => vi.advanceTimersByTime(299));
  act(() => nearScreen(false));
  await answer({ wines: [aWine(1)], next: "cursor-2" });
  act(() => vi.advanceTimersByTime(1000));

  expect(load).toHaveBeenCalledTimes(1);

  expect(screen.getByRole("status").textContent).toBe("");
});

it('says a failure, with "Try again", which loads the same wines again; those loaded stay', async () => {
  const { load, answer, fail } = aLoad();
  renderGrid(load);

  act(() => nearScreen());
  await answer({ wines: [aWine(1)], next: "cursor-2" });
  act(() => nearScreen());
  await fail();

  expect(screen.getByRole("alert").textContent).toBe("Couldn't load more wines.");
  expect(cards()).toHaveLength(1);
  expect(load).toHaveBeenCalledTimes(2);

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(load).toHaveBeenLastCalledWith("quinta-x", { region: "Douro" }, "en", "cursor-2");
  expect(screen.queryByRole("alert")).toBeNull();
  await answer({ wines: [aWine(2)], next: null });

  expect(cards()).toHaveLength(2);
});

for (const { after, next } of [
  { after: "more to come", next: "cursor-2" },
  { after: "the last wines", next: null },
]) {
  it(`keeps focus at the grid's end when "Try again" loads ${after}`, async () => {
    const { load, fail, answer } = aLoad();
    renderGrid(load);
    act(() => nearScreen());
    await fail();
    const retry = screen.getByRole("button", { name: "Try again" });
    retry.focus();

    fireEvent.click(retry);
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    await answer({ wines: [aWine(1)], next });

    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement?.contains(screen.getByRole("status"))).toBe(true);
  });
}

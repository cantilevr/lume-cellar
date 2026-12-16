// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nearScreen, observers, watchIntersections } from "../../intersection";
import { MoreWines } from "@/features/catalogue/components/more-wines";
import { WineCard } from "@/features/catalogue/components/wine-card";
import type { Filters } from "@/features/catalogue/model/filters";
import type { Wine, WinePage } from "@/features/catalogue/model/wine";
import type { Language } from "@/platform/i18n/language";

beforeEach(() => {
  watchIntersections();
  observers.length = 0;
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  sessionStorage.clear();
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
  return render(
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

describe("back to the same place", () => {
  const key = "lume.catalogue:quinta-x:en:region=Douro";

  const place = { wines: [aWine(25)], next: "cursor-2", scrollY: 1200 };

  /** The page on the history entry `entry`, with `history` the entries the browser holds. */
  function onEntry(entry: string, history = ["entry-1", "entry-2", "entry-3"]) {
    vi.stubGlobal("navigation", {
      currentEntry: { key: entry },
      entries: () => history.map((key) => ({ key })),
    });
  }

  function kept() {
    return JSON.parse(sessionStorage.getItem(key) ?? "null") as unknown;
  }

  function keep(entry: string) {
    sessionStorage.setItem(key, JSON.stringify({ [entry]: place }));
  }

  it("keeps, as the buyer leaves, the wines appended, the cursor and where the page was", async () => {
    onEntry("entry-1");
    vi.spyOn(window, "scrollY", "get").mockReturnValue(900);
    const { load, answer } = aLoad();
    const { unmount } = renderGrid(load);
    act(() => nearScreen());
    await answer({ wines: [aWine(25)], next: "cursor-2" });

    unmount();

    expect(kept()).toEqual({
      "entry-1": { wines: [aWine(25)], next: "cursor-2", scrollY: 900 },
    });
  });

  it("back to the entry the buyer left: the wines loaded then after the first 24, scrolled to where the buyer was, loading on from the cursor", () => {
    onEntry("entry-1");
    keep("entry-1");
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { load } = aLoad();
    render(
      <MoreWines
        address="quinta-x"
        filters={{ region: "Douro" }}
        language="en"
        lang={undefined}
        next="cursor-1"
        load={load}
        words={words}
      >
        <WineCard href="/quinta-x/wine-24" wine={aWine(24)} eager={false} />
      </MoreWines>,
    );

    expect(cards()).toEqual(["Quinta do CrastoWine 24", "Quinta do CrastoWine 25"]);
    expect(scrollTo).toHaveBeenCalledWith(0, 1200);
    act(() => nearScreen());
    expect(load).toHaveBeenCalledWith("quinta-x", { region: "Douro" }, "en", "cursor-2");
  });

  it("uses a place once: a reload of the entry starts again", () => {
    onEntry("entry-1");
    keep("entry-1");
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    renderGrid(aLoad().load);

    expect(kept()).toBeNull();
  });

  it("keeps each entry's place: a later visit with the same filters doesn't lose an earlier one", () => {
    onEntry("entry-3");
    keep("entry-1");
    vi.spyOn(window, "scrollY", "get").mockReturnValue(0);
    renderGrid(aLoad().load).unmount();

    onEntry("entry-1");
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    renderGrid(aLoad().load);

    expect(cards()).toEqual(["Quinta do CrastoWine 25"]);
  });

  it("drops the places of entries no longer in the history", () => {
    onEntry("entry-3", ["entry-3"]);
    keep("entry-1");
    vi.spyOn(window, "scrollY", "get").mockReturnValue(0);

    renderGrid(aLoad().load).unmount();

    expect(kept()).toEqual({ "entry-3": { wines: [], next: "cursor-1", scrollY: 0 } });
  });

  it("any other arrival starts from the first 24", () => {
    onEntry("entry-2");
    keep("entry-1");
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { load } = aLoad();
    renderGrid(load);

    expect(cards()).toEqual([]);
    expect(scrollTo).not.toHaveBeenCalled();
    act(() => nearScreen());
    expect(load).toHaveBeenCalledWith("quinta-x", { region: "Douro" }, "en", "cursor-1");
  });

  it("ignores a place kept for other filters", () => {
    onEntry("entry-1");
    keep("entry-1");
    render(
      <MoreWines
        address="quinta-x"
        filters={{ region: "Alentejo" }}
        language="en"
        lang={undefined}
        next="cursor-1"
        load={aLoad().load}
        words={words}
      >
        {null}
      </MoreWines>,
    );

    expect(cards()).toEqual([]);
  });

  it("restores the place again under React's StrictMode, which mounts twice", () => {
    onEntry("entry-1");
    keep("entry-1");
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    render(
      <StrictMode>
        <MoreWines
          address="quinta-x"
          filters={{ region: "Douro" }}
          language="en"
          lang={undefined}
          next="cursor-1"
          load={aLoad().load}
          words={words}
        >
          {null}
        </MoreWines>
      </StrictMode>,
    );

    expect(cards()).toEqual(["Quinta do CrastoWine 25"]);
    expect(scrollTo).toHaveBeenLastCalledWith(0, 1200);
  });

  it("keeps nothing and restores nothing without the Navigation API", () => {
    keep("entry-1");
    const { unmount } = renderGrid(aLoad().load);

    expect(cards()).toEqual([]);
    unmount();
    expect(kept()).toEqual({ "entry-1": place });
  });
});

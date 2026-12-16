import { vi } from "vitest";

/**
 * jsdom has no `IntersectionObserver`: this one is told by the test when what it watches comes near
 * the screen, or leaves, through `nearScreen`. Each test file that renders a list loading more
 * installs it with `watchIntersections`.
 */
const watching = new Set<{ callback: IntersectionObserverCallback; target?: Element }>();

class FakeIntersectionObserver {
  private readonly watcher: { callback: IntersectionObserverCallback; target?: Element };

  readonly options: IntersectionObserverInit | undefined;

  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.watcher = { callback };
    this.options = options;
    observers.push(this);
  }

  observe(target: Element) {
    this.watcher.target = target;
    watching.add(this.watcher);
  }

  disconnect() {
    watching.delete(this.watcher);
  }
}

const observers: FakeIntersectionObserver[] = [];

function watchIntersections() {
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
}

/** Tells every watcher that what it watches is near the screen, or isn't. */
function nearScreen(near = true) {
  for (const { callback, target } of [...watching]) {
    if (!target) continue;
    const entry = { isIntersecting: near, target } as IntersectionObserverEntry;
    callback([entry], {} as IntersectionObserver);
  }
}

export { nearScreen, observers, watchIntersections };

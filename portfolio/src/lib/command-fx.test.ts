import { describe, expect, it, vi } from "vite-plus/test";
import { emitCommandDust, subscribeCommandDust } from "./command-fx";

describe("command-fx", () => {
  it("notifies subscribers when dust is emitted", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeCommandDust(listener);

    emitCommandDust();
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    emitCommandDust();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

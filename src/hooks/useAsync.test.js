import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAsync } from "./useAsync";

describe("useAsync", () => {
  it("tracks loading, data and reloads", async () => {
    const loader = vi.fn().mockResolvedValueOnce("first").mockResolvedValueOnce("second");
    const { result } = renderHook(() => useAsync(loader, ["k"]));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.data).toBe("first"));
    expect(result.current.loading).toBe(false);
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.data).toBe("second"));
  });

  it("exposes errors", async () => {
    const { result } = renderHook(() => useAsync(() => Promise.reject(new Error("nope")), []));
    await waitFor(() => expect(result.current.error?.message).toBe("nope"));
  });

  it("ignores stale responses when deps change", async () => {
    let resolveSlow;
    const loader = vi.fn((k) => (k === "a" ? new Promise((r) => (resolveSlow = r)) : Promise.resolve("B")));
    const { result, rerender } = renderHook(({ k }) => useAsync(() => loader(k), [k]), { initialProps: { k: "a" } });
    rerender({ k: "b" });
    await waitFor(() => expect(result.current.data).toBe("B"));
    await act(async () => resolveSlow("A"));
    expect(result.current.data).toBe("B");
  });
});

// docs/verdict.md §2.5、§2.6：O5/O6 的比对取决于 O1，原始观测独立。
import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchGeo } from "../src/api";
import type { GeoData } from "../src/domain/types";
import { probeDnsEgress } from "../src/probes/dnsEgress";
import { probeIpify } from "../src/probes/ipify";
import { probeStun } from "../src/probes/stun";
import { usePanel } from "../src/usePanel";

vi.mock("../src/api", () => ({ fetchGeo: vi.fn(), fetchRisk: vi.fn() }));
vi.mock("../src/i18n", () => ({
  useCopy: () => ({ errors: { unknown: "unknown" } }),
}));
vi.mock("../src/probes/dnsEgress", () => ({ probeDnsEgress: vi.fn() }));
vi.mock("../src/probes/ipify", () => ({ probeIpify: vi.fn() }));
vi.mock("../src/probes/stun", () => ({ probeStun: vi.fn() }));

// workerd 无 DOM。按调用顺序保留 state/ref，手动触发挂载、重渲染和卸载。
let slots: unknown[];
let cursor: number;
let effect: () => () => void;
const write = vi.fn();
vi.mock("react", () => ({
  useCallback: (fn: unknown) => fn,
  useMemo: (compute: () => unknown) => compute(),
  useEffect: (setup: typeof effect) => {
    effect = setup;
  },
  useRef: (current: unknown) => (slots[cursor++] ??= { current }),
  useState: (initial: unknown) => {
    const i = cursor++;
    if (!(i in slots)) slots[i] = initial;
    return [
      slots[i],
      (next: unknown) => {
        write();
        slots[i] = typeof next === "function" ? next(slots[i]) : next;
      },
    ];
  },
}));

function renderHook<T>(hook: () => T): T {
  cursor = 0;
  return hook();
}

const geo: GeoData = {
  country: "US",
  ip: "192.0.2.1",
  timezone: "UTC",
  region: null,
  city: null,
  postalCode: null,
  continent: null,
  latitude: null,
  longitude: null,
  asn: null,
  asOrganization: null,
  colo: null,
};
const ipv4Only = {
  v4: { reachable: true, ip: "192.0.2.1" },
  v6: { reachable: false },
} as const;

beforeEach(() => {
  slots = [];
  vi.resetAllMocks();
  vi.mocked(fetchGeo).mockResolvedValue(geo);
  vi.mocked(probeIpify).mockResolvedValue(ipv4Only);
  vi.mocked(probeDnsEgress).mockResolvedValue({
    ok: true,
    ecsGeo: "Japan - ISP",
    resolverGeo: null,
  });
  vi.mocked(probeStun).mockResolvedValue({
    webrtcSupported: true,
    reflexiveIps: ["192.0.2.2", "192.0.2.2"],
  });
});

describe("usePanel", () => {
  it("O1 失败后重试成功，复用已有 DNS 和 STUN 观测重新判定", async () => {
    vi.mocked(fetchGeo).mockRejectedValueOnce(new Error("offline"));
    renderHook(usePanel);
    const unmount = effect();
    await vi.waitFor(() =>
      expect(renderHook(usePanel).panel).toMatchObject({
        o1: { status: "failed" },
        o5: {
          status: "done",
          data: { comparison: { reason: "unknownExitCountry" } },
        },
        o6: { status: "done", data: { reason: "unknownExitIp" } },
      }),
    );

    await renderHook(usePanel).runGeo();
    const { panel } = renderHook(usePanel);
    unmount();

    expect(panel).toMatchObject({
      o1: { status: "done", data: geo },
      o5: { data: { comparison: { comparable: true, leak: true } } },
      o6: { data: { comparable: true, mismatch: true } },
    });
    expect(probeDnsEgress).toHaveBeenCalledTimes(1);
    expect(probeStun).toHaveBeenCalledTimes(1);
  });

  it("O1/O3 先发请求迟到时不能覆盖新结果", async () => {
    const panel = renderHook(usePanel);
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    vi.mocked(fetchGeo).mockReturnValueOnce(
      gate.then(() => ({ ...geo, country: "JP" })),
    );
    vi.mocked(probeIpify).mockReturnValueOnce(
      gate.then(
        () =>
          ({
            v4: { reachable: false },
            v6: { reachable: false },
          }) as const,
      ),
    );
    const earlier = [panel.runGeo(), panel.runIpv6()];

    await Promise.all([panel.runGeo(), panel.runIpv6()]);
    release();
    await Promise.all(earlier);

    expect(renderHook(usePanel).panel).toMatchObject({
      o1: { data: geo },
      o3: { status: "done", data: { leak: false } },
    });
  });

  it("卸载后在途请求即使成功也不能写入", async () => {
    renderHook(usePanel);
    const unmount = effect();
    unmount();
    write.mockClear();

    await Promise.all([
      vi.mocked(fetchGeo).mock.results[0].value,
      vi.mocked(probeIpify).mock.results[0].value,
    ]);

    expect(write).not.toHaveBeenCalled();
  });
});

// 面板状态机：把几条独立的检测流程收束成一个 PanelState，并派生覆盖度与综合结论。

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { fetchGeo, fetchRisk } from "./api";
import type { PanelState } from "./domain/checks";
import { INITIAL_PANEL } from "./domain/checks";
import { computeCoverage } from "./domain/coverage";
import { judgeDnsEgress, type DnsEgressProbe } from "./domain/dnsEgress";
import { judgeIpv6 } from "./domain/ipv6";
import { browserTimezone, compareTimezone } from "./domain/timezone";
import { judgeUdpEgress, type StunProbe } from "./domain/udpEgress";
import { computeVerdict, verdictInputFrom } from "./domain/verdict";
import { useCopy } from "./i18n";
import { probeDnsEgress } from "./probes/dnsEgress";
import { probeIpify } from "./probes/ipify";
import { probeStun } from "./probes/stun";

function reasonOf(fallback: string, error: unknown): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

type AutoProbe = "geo" | "ipv6" | "dns" | "udp";

export function usePanel() {
  const copy = useCopy();
  const [checks, setChecks] = useState<PanelState>(INITIAL_PANEL);
  const [dns, setDns] = useState<DnsEgressProbe | null>(null);
  const [stun, setStun] = useState<StunProbe | null>(null);
  const requests = useRef<Partial<Record<AutoProbe, AbortController>>>({});

  // 同一项只允许最新请求写回，各项之间仍并发执行。
  const start = useCallback((key: AutoProbe) => {
    requests.current[key]?.abort();
    const controller = new AbortController();
    requests.current[key] = controller;
    return controller.signal;
  }, []);

  const runGeo = useCallback(async () => {
    const signal = start("geo");
    setChecks((prev) => ({
      ...prev,
      o1: { status: "running" },
      o2: { status: "running" },
    }));

    try {
      const geo = await fetchGeo(copy, signal);
      if (signal.aborted) return;
      const timezone = compareTimezone(browserTimezone(), geo.timezone);
      setChecks((prev) => ({
        ...prev,
        o1: { status: "done", data: geo },
        o2: {
          status: "done",
          data: timezone,
        },
      }));
    } catch (error) {
      if (signal.aborted) return;
      const failed = {
        status: "failed",
        reason: reasonOf(copy.errors.unknown, error),
      } as const;
      setChecks((prev) => ({ ...prev, o1: failed, o2: failed }));
    }
  }, [copy, start]);

  const runIpv6 = useCallback(async () => {
    const signal = start("ipv6");
    setChecks((prev) => ({ ...prev, o3: { status: "running" } }));
    const { v4, v6 } = await probeIpify(signal);
    if (signal.aborted) return;
    setChecks((prev) => ({ ...prev, o3: judgeIpv6(v4, v6) }));
  }, [start]);

  const runDnsEgress = useCallback(async () => {
    const signal = start("dns");
    setDns(null);
    const probe = await probeDnsEgress(signal);
    if (!signal.aborted) setDns(probe);
  }, [start]);

  const runUdpEgress = useCallback(async () => {
    const signal = start("udp");
    setStun(null);
    const probe = await probeStun(signal);
    if (!signal.aborted) setStun(probe);
  }, [start]);

  /** O4 按需触发，token 由调用方（卡片内的 Turnstile 组件）取得后传入。 */
  const runRisk = useCallback(
    async (turnstileToken: string) => {
      setChecks((prev) => ({ ...prev, o4: { status: "running" } }));

      try {
        const data = await fetchRisk(turnstileToken, copy);
        setChecks((prev) => ({ ...prev, o4: { status: "done", data } }));
      } catch (error) {
        // proxycheck 不可用（5001）是检测失败，不是低风险——绝不能呈现成「没查出问题」。
        setChecks((prev) => ({
          ...prev,
          o4: {
            status: "failed",
            reason: reasonOf(copy.errors.unknown, error),
          },
        }));
      }
    },
    [copy],
  );

  const failRisk = useCallback((reason: string) => {
    setChecks((prev) => ({ ...prev, o4: { status: "failed", reason } }));
  }, []);

  useEffect(() => {
    const active = requests.current;
    void runGeo();
    void runIpv6();
    void runDnsEgress();
    void runUdpEgress();
    return () => {
      for (const controller of Object.values(active)) controller.abort();
    };
  }, [runGeo, runIpv6, runDnsEgress, runUdpEgress]);

  // 观测与比对分开：O1 重试后直接用新出口重新判定，无需再次请求 DNS 和 STUN。
  const panel = useMemo<PanelState>(() => {
    if (checks.o1.status === "running") return checks;
    const exit = checks.o1.status === "done" ? checks.o1.data : null;
    return {
      ...checks,
      o5: dns ? judgeDnsEgress(dns, exit?.country ?? null) : INITIAL_PANEL.o5,
      o6: stun ? judgeUdpEgress(stun, exit?.ip ?? null) : INITIAL_PANEL.o6,
    };
  }, [checks, dns, stun]);

  const coverage = useMemo(() => computeCoverage(panel), [panel]);
  const input = useMemo(() => verdictInputFrom(panel), [panel]);
  const verdict = computeVerdict(input);

  return {
    panel,
    coverage,
    verdict,
    input,
    runGeo,
    runIpv6,
    runRisk,
    failRisk,
    runDnsEgress,
    runUdpEgress,
  };
}

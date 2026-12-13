// 检测项状态模型（规格第 2 节总表 / 4.1 卡片五态）。
//
// 仅 CLI 项由固定名册表示，不参与在线检测的状态流转。

import type {
  DnsEgressResult,
  GeoData,
  Ipv6Result,
  RiskData,
  TimezoneResult,
  UdpEgressResult,
} from "./types";

/** 可在线检测项。O5／O6 是分流泄露两项，均为可在线（ADR-0014）。 */
export const ONLINE_CHECK_IDS = ["O1", "O2", "O3", "O4", "O5", "O6"] as const;
/** 仅 CLI 项。C5（原厂商端点检测）已移除，编号废弃不复用（ADR-0013）。 */
export const CLI_CHECK_IDS = ["C1", "C2", "C3", "C4"] as const;

/** 覆盖度的分母恒为 10（契约第 1 节），由两张 ID 表派生，不写死。 */
export const TOTAL_CHECKS = ONLINE_CHECK_IDS.length + CLI_CHECK_IDS.length;

/** 可在线项的四态。「需 CLI」不在其取值域内。 */
export type OnlineCheck<T> =
  | { status: "idle" }
  | { status: "running" }
  | { status: "done"; data: T }
  | { status: "failed"; reason: string };

/** 面板只保存在线检测项的状态。 */
export type PanelState = {
  o1: OnlineCheck<GeoData>;
  o2: OnlineCheck<TimezoneResult>;
  o3: OnlineCheck<Ipv6Result>;
  o4: OnlineCheck<RiskData>;
  o5: OnlineCheck<DnsEgressResult>;
  o6: OnlineCheck<UdpEgressResult>;
};

export const INITIAL_PANEL: PanelState = {
  o1: { status: "running" },
  o2: { status: "running" },
  o3: { status: "running" },
  // O4 是按需检测项，未经用户显式触发不会执行（ADR-0008）。
  o4: { status: "idle" },
  // O5／O6 首屏自动执行：按需的唯一理由是消耗本站共享的第三方配额，这两项都不消耗（契约 §1）。
  o5: { status: "running" },
  o6: { status: "running" },
};

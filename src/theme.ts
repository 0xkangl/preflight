// 双态主题推导与智能自动跟随（docs/specs/2026-12-13-design.md）。
// 纯函数不依赖 DOM，可直接单测；`useTheme` 负责与 React、matchMedia 及跨标签页 storage 同步。

import { useCallback, useEffect, useState } from "react";

/** 实际生效的主题，二态（`:root[data-theme]`）。 */
export type Theme = "light" | "dark";
export type ResolvedTheme = Theme;
/** 持久化的用户覆盖：仅存显式偏离系统的 `light` / `dark`，`null` 表示未覆盖（默认自动跟随系统）。 */
export type StoredTheme = Theme | null;

/** ADR-0016：主题偏好是 ADR-0008「不持久化」立场的显式例外，纯外观、无隐私载荷。 */
export const THEME_STORAGE_KEY = "preflight-theme";

/** 把任意存储值收窄为合法的二态覆盖；旧版 `system` / `auto` 或未知值一律归一为 `null`（自动跟随系统）。 */
export function normalizeStoredTheme(value: unknown): StoredTheme {
  return value === "light" || value === "dark" ? value : null;
}

/** 存储覆盖 + 系统是否深色 → 实际生效主题。 */
export function resolveTheme(
  stored: StoredTheme,
  systemPrefersDark: boolean,
): Theme {
  if (stored === "light") return "light";
  if (stored === "dark") return "dark";
  return systemPrefersDark ? "dark" : "light";
}

/**
 * 单键翻转状态转移（Modern Web Guidance 双态切换规范）：
 * - 目标主题恒为当前画面生效主题的反面；
 * - 若目标主题与当前系统偏好相反，写入字面量覆盖；
 * - 若目标主题恰好回到当前系统偏好，清除存储覆盖以恢复自动跟随。
 */
export function computeNextStoredTheme(
  currentResolved: Theme,
  systemPrefersDark: boolean,
): { nextTheme: Theme; nextStored: StoredTheme } {
  const nextTheme: Theme = currentResolved === "dark" ? "light" : "dark";
  const systemTheme: Theme = systemPrefersDark ? "dark" : "light";
  const nextStored: StoredTheme = nextTheme === systemTheme ? null : nextTheme;
  return { nextTheme, nextStored };
}

/** 容错读取存储覆盖：隐私模式或 SSR 环境下 localStorage 不可用时静默回落为 `null`。 */
export function readStoredTheme(): StoredTheme {
  try {
    if (typeof localStorage === "undefined") return null;
    return normalizeStoredTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return null;
  }
}

/** 容错写入或清除主题覆盖；写入失败时静默忽略，仅影响跨刷新记忆。 */
export function writeStoredTheme(stored: StoredTheme): void {
  try {
    if (typeof localStorage === "undefined") return;
    if (stored === null) {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      localStorage.setItem(THEME_STORAGE_KEY, stored);
    }
  } catch {
    // 忽略：隐私模式等禁止写入的场景下，当次会话状态仍正常切换
  }
}

function readSystemPrefersDark(): boolean {
  try {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    );
  } catch {
    return false;
  }
}

function applyDocumentTheme(stored: StoredTheme, resolved: Theme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.removeAttribute("data-theme-pref");
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", stored ?? "light dark");
  }
}

/**
 * 双态主题状态钩子：
 * 初始值与 `<head>` 防闪白脚本同源；无存储覆盖时实时响应系统 `prefers-color-scheme` 切换，
 * 并通过 `storage` 事件保持多标签页一致。
 */
export function useTheme(): {
  stored: StoredTheme;
  resolved: Theme;
  toggleTheme: () => void;
} {
  const [stored, setStored] = useState<StoredTheme>(() => readStoredTheme());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    readSystemPrefersDark(),
  );

  const resolved = resolveTheme(stored, systemPrefersDark);

  useEffect(() => {
    applyDocumentTheme(stored, resolved);
  }, [stored, resolved]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-color-scheme: dark)")
        : null;
    const handleMediaChange = () => {
      if (mq) setSystemPrefersDark(mq.matches);
    };
    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === THEME_STORAGE_KEY) {
        setStored(readStoredTheme());
      }
    };

    mq?.addEventListener?.("change", handleMediaChange);
    window.addEventListener?.("storage", handleStorage);
    return () => {
      mq?.removeEventListener?.("change", handleMediaChange);
      window.removeEventListener?.("storage", handleStorage);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const currentSystemDark = readSystemPrefersDark();
    const currentResolved = resolveTheme(stored, currentSystemDark);
    const { nextStored } = computeNextStoredTheme(
      currentResolved,
      currentSystemDark,
    );
    writeStoredTheme(nextStored);
    setSystemPrefersDark(currentSystemDark);
    setStored(nextStored);
  }, [stored]);

  return { stored, resolved, toggleTheme };
}

// 双态主题推导与单键直切按钮测试（docs/specs/2026-12-13-design.md：双态主题单键直切）。
//
// 纯函数覆盖二态模型（Theme = "light" | "dark"，StoredTheme = Theme | null）及「切回与系统一致
// 即清除 localStorage 覆盖以恢复自动跟随」的状态转移；组件层用 renderToStaticMarkup 锁定
// 单按钮无下拉菜单结构与双语文案。

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ThemeSwitch } from "../src/components/ThemeSwitch";
import { CopyProvider } from "../src/CopyProvider";
import { COPY, COPY_ZH_HANS, type Lang } from "../src/copy";
import {
  THEME_STORAGE_KEY,
  computeNextStoredTheme,
  normalizeStoredTheme,
  readStoredTheme,
  resolveTheme,
  writeStoredTheme,
  type StoredTheme,
  type Theme,
} from "../src/theme";

describe("THEME_STORAGE_KEY", () => {
  it("保持 preflight-theme 存储键名", () => {
    expect(THEME_STORAGE_KEY).toBe("preflight-theme");
  });
});

describe("normalizeStoredTheme", () => {
  it("识别 light 与 dark，原样返回", () => {
    const light: StoredTheme = normalizeStoredTheme("light");
    const dark: StoredTheme = normalizeStoredTheme("dark");

    expect(light).toBe("light");
    expect(dark).toBe("dark");
  });

  it.each([null, undefined, "", "system", "auto", 0, 1, true, {}])(
    "旧版 system 或非法值 %p 一律回落为 null（自动跟随系统）",
    (raw) => {
      const normalized = normalizeStoredTheme(raw);

      expect(normalized).toBeNull();
    },
  );
});

describe("resolveTheme", () => {
  it("已存 light 覆盖时恒为 light，不受系统明暗影响", () => {
    const onDarkOs: Theme = resolveTheme("light", true);
    const onLightOs: Theme = resolveTheme("light", false);

    expect(onDarkOs).toBe("light");
    expect(onLightOs).toBe("light");
  });

  it("已存 dark 覆盖时恒为 dark，不受系统明暗影响", () => {
    const onDarkOs: Theme = resolveTheme("dark", true);
    const onLightOs: Theme = resolveTheme("dark", false);

    expect(onDarkOs).toBe("dark");
    expect(onLightOs).toBe("dark");
  });

  it("未存覆盖（null）+ 系统深色 → dark", () => {
    const resolved = resolveTheme(null, true);

    expect(resolved).toBe("dark");
  });

  it("未存覆盖（null）+ 系统浅色 → light", () => {
    const resolved = resolveTheme(null, false);

    expect(resolved).toBe("light");
  });
});

describe("computeNextStoredTheme", () => {
  it("系统浅色且当前为 light → 切为 dark，写入 dark 覆盖", () => {
    const result = computeNextStoredTheme("light", false);

    expect(result).toEqual({ nextTheme: "dark", nextStored: "dark" });
  });

  it("系统浅色且当前覆盖为 dark → 切回 light，清除覆盖（null）恢复自动跟随", () => {
    const result = computeNextStoredTheme("dark", false);

    expect(result).toEqual({ nextTheme: "light", nextStored: null });
  });

  it("系统深色且当前为 dark → 切为 light，写入 light 覆盖", () => {
    const result = computeNextStoredTheme("dark", true);

    expect(result).toEqual({ nextTheme: "light", nextStored: "light" });
  });

  it("系统深色且当前覆盖为 light → 切回 dark，清除覆盖（null）恢复自动跟随", () => {
    const result = computeNextStoredTheme("light", true);

    expect(result).toEqual({ nextTheme: "dark", nextStored: null });
  });
});

describe("readStoredTheme", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("localStorage 未存该键（null）→ 返回 null", () => {
    const getItem = vi.fn(() => null);
    vi.stubGlobal("localStorage", { getItem });

    const stored = readStoredTheme();

    expect(getItem).toHaveBeenCalledWith("preflight-theme");
    expect(stored).toBeNull();
  });

  it("localStorage 遗留旧版 system 值 → 返回 null", () => {
    vi.stubGlobal("localStorage", { getItem: () => "system" });

    const stored = readStoredTheme();

    expect(stored).toBeNull();
  });

  it.each(["light", "dark"] as const)(
    "localStorage 存了合法主题 %s → 原样读回",
    (expected) => {
      vi.stubGlobal("localStorage", { getItem: () => expected });

      const stored = readStoredTheme();

      expect(stored).toBe(expected);
    },
  );

  it("localStorage 访问抛异常（如隐私模式）→ 不抛错，返回 null", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("access denied");
      },
    });

    expect(() => readStoredTheme()).not.toThrow();
    expect(readStoredTheme()).toBeNull();
  });

  it("localStorage 全局本身不存在 → 不抛错，返回 null", () => {
    vi.stubGlobal("localStorage", undefined);

    expect(() => readStoredTheme()).not.toThrow();
    expect(readStoredTheme()).toBeNull();
  });
});

describe("writeStoredTheme", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(["light", "dark"] as const)(
    "写入 %s 时调用 localStorage.setItem 保存覆盖",
    (theme) => {
      const setItem = vi.fn();
      const removeItem = vi.fn();
      vi.stubGlobal("localStorage", { setItem, removeItem });

      writeStoredTheme(theme);

      expect(setItem).toHaveBeenCalledWith("preflight-theme", theme);
      expect(removeItem).not.toHaveBeenCalled();
    },
  );

  it("写入 null 时调用 localStorage.removeItem 清除覆盖", () => {
    const setItem = vi.fn();
    const removeItem = vi.fn();
    vi.stubGlobal("localStorage", { setItem, removeItem });

    writeStoredTheme(null);

    expect(removeItem).toHaveBeenCalledWith("preflight-theme");
    expect(setItem).not.toHaveBeenCalled();
  });

  it("setItem 抛异常时静默忽略，不影响调用方", () => {
    vi.stubGlobal("localStorage", {
      setItem: () => {
        throw new Error("access denied");
      },
    });

    expect(() => writeStoredTheme("dark")).not.toThrow();
  });

  it("removeItem 抛异常时静默忽略，不影响调用方", () => {
    vi.stubGlobal("localStorage", {
      removeItem: () => {
        throw new Error("access denied");
      },
    });

    expect(() => writeStoredTheme(null)).not.toThrow();
  });
});

describe("ThemeSwitch 单按钮直切 UI", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubThemeEnv(
    stored: string | null,
    systemPrefersDark: boolean,
  ): void {
    vi.stubGlobal("window", {
      matchMedia: () => ({ matches: systemPrefersDark }),
    });
    vi.stubGlobal("localStorage", {
      getItem: () => stored,
    });
  }

  function renderThemeSwitch(lang: Lang): string {
    return renderToStaticMarkup(
      createElement(CopyProvider, { lang }, createElement(ThemeSwitch)),
    );
  }

  it("只渲染单个 button.theme-switch，不渲染下拉菜单与跟随系统选项", () => {
    stubThemeEnv(null, false);

    const enHtml = renderThemeSwitch("en");
    const zhHtml = renderThemeSwitch("zh-hans");
    const button = enHtml.match(/<button\b[^>]*>/)?.[0];

    expect(enHtml.match(/<button\b/g)).toHaveLength(1);
    expect(button).toBeDefined();
    expect(button).toContain('type="button"');
    expect(button).toContain('class="theme-switch"');
    for (const html of [enHtml, zhHtml]) {
      expect(html).not.toContain('role="menu"');
      expect(html).not.toContain('role="menuitem"');
      expect(html).not.toContain("aria-haspopup");
      expect(html).not.toContain("aria-expanded");
      expect(html).not.toContain("theme-menu-list");
      expect(html).not.toContain("Follow system");
      expect(html).not.toContain("跟随系统");
    }
  });

  it.each([
    ["en", null, false, "Switch to dark theme", COPY] as const,
    ["en", "light", true, "Switch to dark theme", COPY] as const,
    ["zh-hans", null, false, "切换为深色主题", COPY_ZH_HANS] as const,
    ["zh-hans", "light", true, "切换为深色主题", COPY_ZH_HANS] as const,
  ])(
    "当前生效为 light（lang=%s, stored=%s, systemDark=%s）→ aria-label 与 title 显示「%s」",
    (lang, stored, systemDark, expectedLabel, copy) => {
      stubThemeEnv(stored, systemDark);

      const html = renderThemeSwitch(lang);
      const button = html.match(/<button\b[^>]*>/)?.[0];

      expect(copy.nav.theme.switchToDark).toBe(expectedLabel);
      expect(button).toBeDefined();
      expect(button).toContain(`aria-label="${expectedLabel}"`);
      expect(button).toContain(`title="${expectedLabel}"`);
    },
  );

  it.each([
    ["en", null, true, "Switch to light theme", COPY] as const,
    ["en", "dark", false, "Switch to light theme", COPY] as const,
    ["zh-hans", null, true, "切换为浅色主题", COPY_ZH_HANS] as const,
    ["zh-hans", "dark", false, "切换为浅色主题", COPY_ZH_HANS] as const,
  ])(
    "当前生效为 dark（lang=%s, stored=%s, systemDark=%s）→ aria-label 与 title 显示「%s」",
    (lang, stored, systemDark, expectedLabel, copy) => {
      stubThemeEnv(stored, systemDark);

      const html = renderThemeSwitch(lang);
      const button = html.match(/<button\b[^>]*>/)?.[0];

      expect(copy.nav.theme.switchToLight).toBe(expectedLabel);
      expect(button).toBeDefined();
      expect(button).toContain(`aria-label="${expectedLabel}"`);
      expect(button).toContain(`title="${expectedLabel}"`);
    },
  );
});

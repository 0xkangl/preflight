// 语言切换器简写单键直切（docs/specs/2026-12-13-design.md：语言简写单键直切）：
// 真 <a href> 路径直跳、不写本地存储，英文页显示「中文」、中文页显示「EN」，
// 保留完整无障碍 aria-label 与 hrefLang / lang 标记及子页路径保留。
//
// 用 react-dom/server 的 renderToStaticMarkup 出静态 HTML，与 tests/footer.test.ts /
// tests/render.test.ts 同一套手法，不引 jsdom、不引 testing-library。

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LangSwitch } from "../src/components/LangSwitch";
import { CopyProvider } from "../src/CopyProvider";
import type { Lang } from "../src/copy";

function renderLangSwitch(lang: Lang, pageSlug?: string): string {
  return renderToStaticMarkup(
    createElement(
      CopyProvider,
      { lang },
      createElement(
        LangSwitch,
        pageSlug === undefined ? { lang } : { lang, pageSlug },
      ),
    ),
  );
}

describe("语言切换器：简写单键直切", () => {
  it("/ 页面（en）指向 /zh-hans，显示简写「中文」与完整 aria-label，不出现旧全称或当前语种", () => {
    const html = renderLangSwitch("en");

    const href = html.match(/href="([^"]*)"/)?.[1];
    // renderToStaticMarkup 原样输出 JSX 的 hrefLang 大小写（HTML 属性名不区分大小写）。
    const hrefLang = html.match(/hrefLang="([^"]*)"/)?.[1];
    const ariaLabel = html.match(/aria-label="([^"]*)"/)?.[1];

    expect(href).toBe("/zh-hans");
    expect(hrefLang).toBe("zh-Hans");
    expect(ariaLabel).toBe("Switch language to 中文");
    expect(html).toContain('<span class="lang-switch-label">中文</span>');
    expect(html).not.toContain("简体中文");
    expect(html).not.toContain(">EN<");
    expect(html).not.toContain("English");
  });

  it("/zh-hans 页面（zh-hans）指向 /，显示简写「EN」与完整 aria-label，不出现旧全称或当前语种", () => {
    const html = renderLangSwitch("zh-hans");

    const href = html.match(/href="([^"]*)"/)?.[1];
    const hrefLang = html.match(/hrefLang="([^"]*)"/)?.[1];
    const ariaLabel = html.match(/aria-label="([^"]*)"/)?.[1];

    expect(href).toBe("/");
    expect(hrefLang).toBe("en");
    expect(ariaLabel).toBe("切换语言到 EN");
    expect(html).toContain('<span class="lang-switch-label">EN</span>');
    expect(html).not.toContain("English");
    expect(html).not.toContain(">中文<");
    expect(html).not.toContain("简体中文");
  });

  it("两个语种互为镜像：href 不相等，显示简写也不相等", () => {
    const enHtml = renderLangSwitch("en");
    const zhHtml = renderLangSwitch("zh-hans");

    const enHref = enHtml.match(/href="([^"]*)"/)?.[1];
    const zhHref = zhHtml.match(/href="([^"]*)"/)?.[1];
    const enLabel = enHtml.match(
      /<span class="lang-switch-label">([^<]*)<\/span>/,
    )?.[1];
    const zhLabel = zhHtml.match(
      /<span class="lang-switch-label">([^<]*)<\/span>/,
    )?.[1];

    expect(enHref).not.toBe(zhHref);
    expect(enLabel).not.toBe(zhLabel);
  });

  it.each([
    ["/dns/", "/zh-hans/dns/", "/dns/"] as const,
    ["/guide/", "/zh-hans/guide/", "/guide/"] as const,
    ["/privacy/", "/zh-hans/privacy/", "/privacy/"] as const,
    ["/terms/", "/zh-hans/terms/", "/terms/"] as const,
  ])(
    "子页 %s 切语言时保留当前子路径（en → %s，zh-hans → %s）",
    (pageSlug, expectedZhHref, expectedEnHref) => {
      const enHtml = renderLangSwitch("en", pageSlug);
      const zhHtml = renderLangSwitch("zh-hans", pageSlug);

      expect(enHtml.match(/href="([^"]*)"/)?.[1]).toBe(expectedZhHref);
      expect(zhHtml.match(/href="([^"]*)"/)?.[1]).toBe(expectedEnHref);
    },
  );

  it("是真 <a> 元素，不是 button / onClick 触发", () => {
    const html = renderLangSwitch("en");

    expect(html).toMatch(/^<a\b/);
    expect(html).not.toContain("<button");
  });
});

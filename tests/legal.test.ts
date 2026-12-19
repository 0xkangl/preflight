// 法务页联系方式（docs/specs/2026-08-14-legal-pages.md §2）。
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, expect, it } from "vitest";

import { LegalPage, type LegalDoc } from "../src/components/LegalPage";
import { CopyProvider } from "../src/CopyProvider";
import type { Lang } from "../src/copy";

// 顶栏的主题切换器在渲染时读取系统主题。
beforeAll(() => {
  (globalThis as { window?: unknown }).window = {
    matchMedia: () => ({ matches: false }),
  };
});

afterAll(() => {
  delete (globalThis as { window?: unknown }).window;
});

function renderLegal(lang: Lang, doc: LegalDoc): string {
  return renderToStaticMarkup(
    createElement(
      CopyProvider,
      { lang },
      createElement(LegalPage, { lang, doc }),
    ),
  );
}

it.each([["en", "Contact us"] as const, ["zh-hans", "联系我们"] as const])(
  "%s 版使用条款最后一节提供联系邮箱",
  (lang, heading) => {
    const html = renderLegal(lang, "terms");
    const lastSection = html.match(/<section\b[^>]*>.*?<\/section>/gs)?.at(-1);

    expect(lastSection).toContain(`<h2>${heading}</h2>`);
    expect(lastSection).toMatch(
      /<a\b[^>]*href="mailto:contact@omnikit\.run"[^>]*>contact@omnikit\.run<\/a>/,
    );
  },
);

it.each(["en", "zh-hans"] as const)(
  "%s 版隐私说明仅在页脚展示联系邮箱",
  (lang) => {
    const html = renderLegal(lang, "privacy");

    const [body, footer] = html.split("<footer");
    expect(body).not.toContain("contact@omnikit.run");
    expect(body).not.toContain("mailto:");
    expect(footer).toContain('href="mailto:contact@omnikit.run"');
  },
);

// O6 探测 stun.cloudflare.com 与 stun.l.google.com（src/probes/stun.ts），
// 使用条款的第三方服务清单不得遗漏 Google STUN。
it.each([
  ["en", "Third-party services"] as const,
  ["zh-hans", "第三方服务"] as const,
])(
  "%s 版使用条款的第三方服务一节包含 Google STUN 及全部第三方服务",
  (lang, heading) => {
    const html = renderLegal(lang, "terms");
    const section = html
      .match(/<section\b[^>]*>.*?<\/section>/gs)
      ?.find((s) => s.includes(`<h2>${heading}</h2>`));

    expect(section).toBeDefined();
    expect(section).toContain("ipify");
    expect(section).toContain("ip-api.com");
    expect(section).toContain("Cloudflare");
    expect(section).toContain("STUN");
    expect(section).toMatch(/Google|stun\.l\.google\.com/i);
    expect(section).toContain("proxycheck.io");
    expect(section).toContain("StopForumSpam");
  },
);

it.each([
  ["en", "Cookies and local storage", "light / dark"] as const,
  ["zh-hans", "Cookie 与本地存储", "浅色 / 深色"] as const,
])(
  "%s 版隐私说明的本地存储一节声明 preflight-theme 仅保存浅色 / 深色偏好，不再提及跟随系统档",
  (lang, heading, themeOptions) => {
    const html = renderLegal(lang, "privacy");
    const section = html
      .match(/<section\b[^>]*>.*?<\/section>/gs)
      ?.find((s) => s.includes(`<h2>${heading}</h2>`));

    expect(section).toBeDefined();
    expect(section).toContain("preflight-theme");
    expect(section).toContain(themeOptions);
    expect(section).not.toContain("system");
    expect(section).not.toContain("跟随系统");
  },
);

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

it.each(["en", "zh-hans"] as const)("%s 版隐私说明不展示联系邮箱", (lang) => {
  const html = renderLegal(lang, "privacy");

  expect(html).not.toContain("contact@omnikit.run");
  expect(html).not.toContain("mailto:");
});

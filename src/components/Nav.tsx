// 顶部 sticky 导航：首页与 /dns/ 共用同一套结构与样式。
// 锚点指向首页各分区：在首页用纯片段（原地平滑滚动），在子页带上语种首页路径（整页跳转后落到锚点）。

import { pageUrl, type Lang } from "../copy";
import { ProductLinks } from "./ProductLinks";
import { LangSwitch } from "./LangSwitch";
import { ThemeSwitch } from "./ThemeSwitch";
import { useCopy } from "../i18n";

export function Nav({
  lang,
  pageSlug = "/",
}: {
  lang: Lang;
  pageSlug?: string;
}) {
  const COPY = useCopy();
  const home = pageUrl(lang, "/");
  const anchorBase = pageSlug === "/" ? "" : home;

  return (
    <nav className="nav">
      <div className="nav-in">
        {/* 品牌链回当前语种首页；停在首页时点它就是重新加载，符合 logo 的通行预期。 */}
        {/* 内联 SVG 而非 <img src="/favicon.svg">：颜色要跟站点 data-theme 主题走，
            <img> 里的 favicon 只认系统 prefers-color-scheme。几何为 logo 简化层，
            规格见 docs/specs/2026-12-13-design.md。 */}
        <a className="brand" href={home}>
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 40 40"
            width="32"
            height="32"
            fill="var(--accent)"
          >
            <path
              fillRule="evenodd"
              d="M2 7h26c9 0 12 8 7 15-3 4-7 6-13 6h-5l-4 8H4l12-23h-8zM19 22l4-8h6c2 0 2 2 1 4-1 2-3 4-6 4z"
            />
            <path d="M2 16h9l-3 6z" />
          </svg>
          {/* 品牌名单独包一层：窄屏时顶栏放不下它，收成只剩 logo 的形态。
              用视觉隐藏而非 display:none——否则这个链接只剩 aria-hidden 的 svg，
              读屏读到的是一个没有名字的链接。 */}
          <span className="brand-name">{COPY.nav.brand}</span>
        </a>
        <button
          className="product-trigger"
          type="button"
          popoverTarget="products"
          aria-label={COPY.products.name}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M1 1h6v6H1zm8 0h6v6H9zM1 9h6v6H1zm8 0h6v6H9z" />
          </svg>
          <span>{COPY.products.trigger} ▾</span>
        </button>
        <div id="products" popover="auto">
          <ProductLinks detailed />
        </div>
        <div className="nav-links">
          <a href={`${anchorBase}#checks`}>{COPY.nav.checks}</a>
          <a href={`${anchorBase}#cli-checks`}>{COPY.nav.cliChecks}</a>
          <a href={`${anchorBase}#why`}>{COPY.nav.why}</a>
          <a href={`${anchorBase}#install`}>{COPY.nav.install}</a>
          <a href={`${anchorBase}#compare`}>{COPY.nav.compare}</a>
        </div>
        {/* DNS 清单与 CLI 手册是顶栏里仅有的跨页链接，故意不放进 .nav-links：
            那一组在窄屏上整组隐藏——锚点靠垂直滚动就能到达，跨页链接不能，
            隐藏它等于在窄屏彻底断掉这两个页面的入口（Web 面板没有 DNS 检测卡，
            C2 是 CLI-only；手册页在站内的另一个入口只有首页安装区块）。 */}
        {/* 新标签打开：顶栏在检测面板上方常驻，同标签跳走会打断用户正在进行的检测。
            带 rel="noopener"——即便同源也照挂，避免新页面拿到 window.opener。 */}
        <div className="nav-pages">
          <a
            className="nav-dns"
            href={pageUrl(lang, "/dns/")}
            target="_blank"
            rel="noopener"
            aria-current={pageSlug === "/dns/" ? "page" : undefined}
          >
            {COPY.nav.dns}
          </a>
          <a
            className="nav-guide"
            href={pageUrl(lang, "/guide/")}
            target="_blank"
            rel="noopener"
            aria-current={pageSlug === "/guide/" ? "page" : undefined}
          >
            {COPY.nav.guide}
          </a>
        </div>
        <div className="nav-tools">
          <ThemeSwitch />
          <LangSwitch lang={lang} pageSlug={pageSlug} />
        </div>
      </div>
    </nav>
  );
}

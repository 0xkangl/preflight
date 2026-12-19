// 页脚双栏披露（原型 .footer，规格 §4 要点 5）：披露内容以现网 src/locales/*.ts 文案为准，
// 按「自动发起／需手动触发」两栏排布，原文一字未改，只是从一段长文拆成结构化两栏。
//
// 硬性红线：原型页脚里的「本页为设计稿」声明是关于稿件本身的元信息，不是产品内容，
// 绝不落地——落地就是把设计稿声明发到生产站上。

import { pageUrl, type Lang } from "../copy.ts";
import { useCopy } from "../i18n.ts";

import { ProductLinks } from "./ProductLinks.tsx";

// compact：只保留产品导航和版权行。披露两栏讲的是首页检测行为
// （自动发起/需手动触发），dns/guide 这类静态内容页不发起检测，披露放上去是错误陈述。
export function Footer({
  lang,
  compact = false,
}: {
  lang: Lang;
  compact?: boolean;
}) {
  const COPY = useCopy();
  const { footer } = COPY;

  return (
    <footer className="site-footer">
      {!compact && (
        <>
          <p className="footer-lede">{footer.privacy}</p>
          <div className="footer-cols">
            <div>
              <span className="eyebrow">{footer.autoLabel}</span>
              <p>{footer.autoBody}</p>
            </div>
            <div>
              <span className="eyebrow">{footer.onDemandLabel}</span>
              <p>{footer.onDemandBody}</p>
            </div>
          </div>
        </>
      )}
      <nav className="footer-products" aria-label={COPY.products.heading}>
        <strong>{COPY.products.heading}</strong>
        <ProductLinks />
        <a
          className="product-attribution"
          href="https://omnikit.run/"
          target="_blank"
          rel="noopener noreferrer"
        >
          {COPY.products.attribution} ↗
        </a>
      </nav>
      <p className="footer-copyright">
        <span>
          © {new Date().getFullYear()}{" "}
          <a
            className="footer-company"
            href="https://omnikit.run/"
            target="_blank"
            rel="noopener noreferrer"
          >
            OmniKit
          </a>
          . {COPY.products.rights}
        </span>
        <span className="footer-links">
          <a href={pageUrl(lang, "/terms/")} target="_blank" rel="noopener">
            {COPY.legal.termsLink}
          </a>
          <a href={pageUrl(lang, "/privacy/")} target="_blank" rel="noopener">
            {COPY.legal.privacyLink}
          </a>
          <a href="mailto:contact@omnikit.run">contact@omnikit.run</a>
        </span>
      </p>
    </footer>
  );
}

// /privacy/ 与 /terms/ 及其中文版的独立页面（spec docs/specs/2026-08-14-legal-pages.md）。

import { type Lang } from "../copy";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { useCopy } from "../i18n";

const CONTACT_EMAIL = "contact@omnikit.run";

export type LegalDoc = "privacy" | "terms";

export function LegalPage({ lang, doc }: { lang: Lang; doc: LegalDoc }) {
  const COPY = useCopy();
  const page = COPY.legal[doc];

  return (
    <>
      <Nav lang={lang} pageSlug={`/${doc}/`} />

      <main className="legal-main">
        <h1>{page.heading}</h1>
        <p className="legal-lede">{page.lede}</p>

        {page.sections.map((section) => (
          <section key={section.heading} className="legal-section">
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </section>
        ))}

        {"contactHeading" in page && (
          <section className="legal-section">
            <h2>{page.contactHeading}</h2>
            <p>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
          </section>
        )}

        <p className="legal-updated">{page.updated}</p>
        <Footer lang={lang} compact />
      </main>
    </>
  );
}

import { useState } from "react";
// /dns/ 与 /zh-hans/dns/ 的独立页面（spec §5）。
// 只渲染静态表，不做实测（浏览器发不出 DNS 查询，spec §5.2）。

import { filterServers, type Variant } from "../domain/dnsDirectory";
import { type Lang } from "../copy";
import { CopyButton } from "./Card";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { useCopy } from "../i18n";

function variantLabel(
  variant: Variant,
  COPY: ReturnType<typeof useCopy>,
): string {
  return COPY.dns.variants[variant];
}

function DnsShell({ lang }: { lang: Lang }) {
  const COPY = useCopy();
  const [query, setQuery] = useState("");
  const [variant, setVariant] = useState("all");
  const results = filterServers(query, variant);

  return (
    <>
      <Nav lang={lang} pageSlug="/dns/" />

      <main className="dns-main">
        <h1>{COPY.dns.heading}</h1>

        <div className="filters">
          <input
            type="search"
            aria-label={COPY.actions.search}
            placeholder={COPY.actions.search}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label={COPY.dns.tableHeaders.filter}
            value={variant}
            onChange={(e) => setVariant(e.target.value)}
          >
            <option value="all">{COPY.actions.all}</option>
            {Object.entries(COPY.dns.variants).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <p role="status">{results.length === 0 ? COPY.actions.empty : null}</p>
        <div className="dns-table-wrap">
          <table className="dns-table">
            <thead>
              <tr>
                <th>{COPY.dns.tableHeaders.ip}</th>
                <th>{COPY.dns.tableHeaders.provider}</th>
                <th>{COPY.dns.tableHeaders.region}</th>
                <th>{COPY.dns.tableHeaders.filter}</th>
              </tr>
            </thead>
            <tbody>
              {results.map((s) => (
                <tr key={s.ip}>
                  <td className="dns-ip">
                    <span>{s.ip}</span>
                    <CopyButton text={s.ip} />
                  </td>
                  <td>{s.name}</td>
                  <td className="dns-region">{s.region}</td>
                  <td>{variantLabel(s.variant, COPY)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="dns-cli-hint">{COPY.dns.cliHint}</p>

        <Footer lang={lang} compact />
      </main>
    </>
  );
}

export function DnsPage({ lang }: { lang: Lang }) {
  return <DnsShell lang={lang} />;
}

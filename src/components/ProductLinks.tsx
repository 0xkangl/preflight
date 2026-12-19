import { useCopy } from "../i18n.ts";

const PRODUCTS = [
  {
    key: "tools",
    name: "Developer Tools",
    href: "https://omnikit.run/",
    icon: "M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18",
  },
  {
    key: "sqlite",
    name: "SQLite Lens",
    href: "https://sqlite.omnikit.run/",
    icon: "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  },
  {
    key: "preflight",
    name: "Preflight",
    href: "https://preflight.omnikit.run/",
    icon: "M2 12h5l3-9 4 18 3-9h5",
  },
  {
    key: "tabs",
    name: "Tab Station",
    href: "https://tabstation.omnikit.run/",
    icon: "M3 5h18v14H3zM3 10h18M9 5v5m6-5v5",
  },
] as const;

export function ProductLinks({ detailed = false }: { detailed?: boolean }) {
  const { products } = useCopy();
  return PRODUCTS.map(({ name, href, key, icon }) => {
    const current = key === "preflight";
    const { label, description } = products[key];
    const body = (
      <>
        {detailed && (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path d={icon} />
          </svg>
        )}
        <span>
          {name}
          {!detailed && key === "tabs" && ` (${label})`}{" "}
          {current ? (
            detailed && <small>{products.current}</small>
          ) : (
            <span aria-hidden="true">↗</span>
          )}
          {detailed && <span className="product-label">{label}</span>}
          {detailed && (
            <span className="product-description">{description}</span>
          )}
        </span>
      </>
    );
    return current ? (
      <span key={key} aria-current="true">
        {body}
      </span>
    ) : (
      <a key={key} href={href} target="_blank" rel="noopener noreferrer">
        {body}
      </a>
    );
  });
}

import dnsData from "../../docs/dns-servers.json";

export type Variant = "standard" | "security" | "family" | "adblock";

type DnsServer = {
  ip: string;
  name: string;
  region: string;
  variant: Variant;
};

const SERVERS = (dnsData as { servers: DnsServer[] }).servers;

export function filterServers(query: string, variant: string) {
  const term = query.trim().toLowerCase();
  return SERVERS.filter(
    (s) =>
      (variant === "all" || s.variant === variant) &&
      [s.ip, s.name, s.region].some((value) =>
        value.toLowerCase().includes(term),
      ),
  );
}

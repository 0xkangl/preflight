import dnsData from "../../docs/dns-servers.json";

type Variant = "standard" | "security" | "family" | "adblock";

type DnsServer = {
  ip: string;
  name: string;
  region: string;
  variant: Variant;
};

const SERVERS = (dnsData as { servers: DnsServer[] }).servers;

export function filterServers(query: string, variant: string): DnsServer[] {
  const term = query.trim().toLowerCase();
  return SERVERS.filter(
    (s) =>
      (variant === "all" || s.variant === variant) &&
      (term === "" ||
        s.ip.toLowerCase().includes(term) ||
        s.name.toLowerCase().includes(term) ||
        s.region.toLowerCase().includes(term)),
  );
}

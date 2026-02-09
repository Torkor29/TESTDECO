import { normalizeDomain } from "@testdeco/shared";

export type DiscoveryCandidate = { domain: string; title: string; snippet?: string; exampleUrls: string[]; score: number; provider: string; countryHint?: string };

export async function providerSeed(query: string): Promise<DiscoveryCandidate[]> {
  const seed = (await import("../../../../prisma/seedSources.json")).default as Array<{ domain: string; keywords: string[] }>;
  const q = query.toLowerCase();
  return seed
    .filter((s) => s.keywords.some((k) => q.includes(k.toLowerCase()) || k.toLowerCase().includes(q)))
    .map((s) => ({ domain: s.domain, title: s.domain, snippet: "seed match", exampleUrls: [`https://${s.domain}`], score: 0.8, provider: "ProviderSeed" }));
}

export async function providerPublicDirectories(query: string): Promise<DiscoveryCandidate[]> {
  const pages = [
    `https://www.etsy.com/search?q=${encodeURIComponent(query)}`,
    `https://www.amazon.fr/s?k=${encodeURIComponent(query)}`
  ];
  const out: DiscoveryCandidate[] = [];
  for (const page of pages) {
    const html = await fetch(page, { headers: { "user-agent": process.env.DISCOVERY_USER_AGENT ?? "TestDecoBot/1.0" } }).then((r) => r.text()).catch(() => "");
    const matches = [...html.matchAll(/https?:\/\/([a-z0-9.-]+)\//gi)].slice(0, 20);
    for (const m of matches) {
      const domain = normalizeDomain(m[1]);
      if (["etsy.com", "amazon.fr", "google.com"].includes(domain)) continue;
      out.push({ domain, title: domain, snippet: "public directory", exampleUrls: [`https://${domain}`], score: 0.55, provider: "ProviderPublicDirectories" });
    }
  }
  return out;
}

export async function providerSearchHtml(query: string): Promise<DiscoveryCandidate[]> {
  if (!process.env.DISCOVERY_SEARCH_PROVIDER) return [];
  const html = await fetch(`https://duckduckgo.com/html/?q=${encodeURIComponent(query + " décoration")}`, { headers: { "user-agent": process.env.DISCOVERY_USER_AGENT ?? "TestDecoBot/1.0" } }).then((r) => r.text()).catch(() => "");
  return [...html.matchAll(/uddg=(https?%3A%2F%2F[^&]+)/g)].slice(0, 12).map((m) => {
    const decoded = decodeURIComponent(m[1]);
    const domain = normalizeDomain(decoded);
    return { domain, title: domain, snippet: "search html", exampleUrls: [decoded], score: 0.45, provider: "ProviderSearchHtml" };
  });
}

export async function runDiscovery(query: string): Promise<DiscoveryCandidate[]> {
  const all = [...await providerSeed(query), ...await providerPublicDirectories(query), ...await providerSearchHtml(query)];
  const dedup = new Map<string, DiscoveryCandidate>();
  for (const r of all) {
    const ex = dedup.get(r.domain);
    if (!ex || r.score > ex.score) dedup.set(r.domain, r);
  }
  return [...dedup.values()].sort((a, b) => b.score - a.score);
}

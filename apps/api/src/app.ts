import Fastify from "fastify";
import { PrismaClient } from "@prisma/client";
import { Queue } from "bullmq";
import Redis from "ioredis";
import { itemSchema, packSchema, sourceSchema, tagSchema } from "@testdeco/shared";
import { computeUniqueKey, normalizeDomain, parseDimensions, parsePrice } from "@testdeco/shared";

export const prisma = new PrismaClient();
const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", { maxRetriesPerRequest: null });

async function discoverSources(query: string) {
  const seed = (await import("../../../prisma/seedSources.json")).default as Array<{domain:string;keywords:string[]}>;
  const q = query.toLowerCase();
  const fromSeed = seed.filter((s)=>s.keywords.some((k)=>q.includes(k.toLowerCase())||k.toLowerCase().includes(q))).map((s)=>({domain:s.domain,title:s.domain,snippet:"seed",exampleUrls:[`https://${s.domain}`],score:0.8,provider:"ProviderSeed"}));
  const fromDirectories = [{domain:"etsy.com",title:"Etsy",snippet:"directory",exampleUrls:["https://etsy.com"],score:0.3,provider:"ProviderPublicDirectories"}];
  return [...fromSeed, ...fromDirectories.filter((d)=>!fromSeed.find((s)=>s.domain===d.domain))];
}

const queues = {
  source_scan: new Queue("source_scan", { connection: redis }),
  source_ingest: new Queue("source_ingest", { connection: redis }),
  item_extract: new Queue("item_extract", { connection: redis }),
  discovery: new Queue("discovery", { connection: redis })
};

export const buildApp = () => {
  const app = Fastify({ logger: true });
  app.get("/api/health", async () => ({ ok: true }));

  app.get("/api/items", async (req) => {
    const q = req.query as any;
    const page = Number(q.page ?? 1); const pageSize = Number(q.pageSize ?? 20);
    const where: any = {
      AND: [
        q.query ? { OR: [{ title: { contains: q.query, mode: "insensitive" } }, { shortDescription: { contains: q.query, mode: "insensitive" } }, { notes: { contains: q.query, mode: "insensitive" } }] } : {},
        q.favorite !== undefined ? { isFavorite: q.favorite === "true" } : {},
        q.purchased !== undefined ? { isPurchased: q.purchased === "true" } : {},
      ]
    };
    return prisma.item.findMany({ where, include: { itemTags: { include: { tag: true } } }, skip: (page - 1) * pageSize, take: pageSize, orderBy: { createdAt: q.sort === "createdAt_asc" ? "asc" : "desc" } });
  });

  app.post("/api/items/import-url", async (req) => {
    const { url } = req.body as { url: string };
    const price = parsePrice("€ 99,90");
    return { normalizedDraft: { url, sourceDomain: normalizeDomain(url), title: `Import ${normalizeDomain(url)}`, images: [], colors: [], materials: [], ...price, dimensionsParsed: parseDimensions("30x20x10 cm") } };
  });

  app.post("/api/items", async (req) => {
    const payload = itemSchema.parse(req.body);
    return prisma.item.create({ data: { ...payload, sourceId: payload.sourceId ?? undefined, purchasedAt: payload.purchasedAt ? new Date(payload.purchasedAt) : null, uniqueKey: computeUniqueKey(payload.sourceDomain, payload.title, payload.images[0]) } as any });
  });
  app.get("/api/items/:id", async (req) => prisma.item.findUnique({ where: { id: (req.params as any).id }, include: { itemTags: { include: { tag: true } } } }));
  app.patch("/api/items/:id", async (req) => prisma.item.update({ where: { id: (req.params as any).id }, data: req.body as any }));
  app.delete("/api/items/:id", async (req) => prisma.item.delete({ where: { id: (req.params as any).id } }));
  app.post("/api/items/:id/tags", async (req) => {
    const { tagIdsToAdd = [], tagIdsToRemove = [] } = req.body as any;
    const id = (req.params as any).id;
    await Promise.all(tagIdsToAdd.map((tagId: string) => prisma.itemTag.upsert({ where: { itemId_tagId: { itemId: id, tagId } }, update: {}, create: { itemId: id, tagId } })));
    await prisma.itemTag.deleteMany({ where: { itemId: id, tagId: { in: tagIdsToRemove } } });
    return { ok: true };
  });
  app.post("/api/items/:id/toggle-favorite", async (req) => {
    const it = await prisma.item.findUniqueOrThrow({ where: { id: (req.params as any).id } });
    return prisma.item.update({ where: { id: it.id }, data: { isFavorite: !it.isFavorite } });
  });
  app.post("/api/items/:id/toggle-purchased", async (req) => {
    const body = req.body as any;
    const it = await prisma.item.findUniqueOrThrow({ where: { id: (req.params as any).id } });
    return prisma.item.update({ where: { id: it.id }, data: { isPurchased: !it.isPurchased, purchasedPrice: body.purchasedPrice ?? it.purchasedPrice, quantity: body.quantity ?? it.quantity, purchasedAt: body.purchasedAt ? new Date(body.purchasedAt) : new Date() } });
  });

  app.get("/api/tags", async () => prisma.tag.findMany());
  app.post("/api/tags", async (req) => prisma.tag.create({ data: tagSchema.parse(req.body) }));
  app.patch("/api/tags/:id", async (req) => prisma.tag.update({ where: { id: (req.params as any).id }, data: req.body as any }));
  app.delete("/api/tags/:id", async (req) => prisma.tag.delete({ where: { id: (req.params as any).id } }));

  app.get("/api/packs", async () => prisma.pack.findMany({ include: { items: true } }));
  app.post("/api/packs", async (req) => prisma.pack.create({ data: packSchema.parse(req.body) }));
  app.get("/api/packs/:id", async (req) => prisma.pack.findUnique({ where: { id: (req.params as any).id }, include: { items: { include: { item: true } } } }));
  app.patch("/api/packs/:id", async (req) => prisma.pack.update({ where: { id: (req.params as any).id }, data: req.body as any }));
  app.delete("/api/packs/:id", async (req) => prisma.pack.delete({ where: { id: (req.params as any).id } }));
  app.post("/api/packs/:id/items", async (req) => prisma.packItem.upsert({ where: { packId_itemId: { packId: (req.params as any).id, itemId: (req.body as any).itemId } }, update: req.body as any, create: { packId: (req.params as any).id, ...(req.body as any) } }));
  app.patch("/api/packs/:id/items/:itemId", async (req) => prisma.packItem.update({ where: { packId_itemId: { packId: (req.params as any).id, itemId: (req.params as any).itemId } }, data: req.body as any }));
  app.delete("/api/packs/:id/items/:itemId", async (req) => prisma.packItem.delete({ where: { packId_itemId: { packId: (req.params as any).id, itemId: (req.params as any).itemId } } }));
  app.get("/api/packs/:id/export.csv", async (req, reply) => {
    const rows = await prisma.packItem.findMany({ where: { packId: (req.params as any).id }, include: { item: true } });
    const csv = ["title,quantity,url", ...rows.map((r) => `${r.item.title},${r.quantity},${r.item.url}`)].join("\n");
    reply.header("content-type", "text/csv").send(csv);
  });

  app.get("/api/sources", async () => prisma.source.findMany());
  app.post("/api/sources", async (req) => prisma.source.create({ data: sourceSchema.parse(req.body) }));
  app.get("/api/sources/:id", async (req) => prisma.source.findUnique({ where: { id: (req.params as any).id } }));
  app.patch("/api/sources/:id", async (req) => prisma.source.update({ where: { id: (req.params as any).id }, data: req.body as any }));
  app.delete("/api/sources/:id", async (req) => prisma.source.delete({ where: { id: (req.params as any).id } }));
  app.post("/api/sources/:id/scan", async (req) => {
    const sourceId = (req.params as any).id;
    const jobRun = await prisma.jobRun.create({ data: { type: "source_scan", input: { sourceId } } });
    await queues.source_scan.add("source_scan", { sourceId, jobRunId: jobRun.id });
    return jobRun;
  });
  app.post("/api/sources/:id/ingest", async (req) => {
    const sourceId = (req.params as any).id;
    const jobRun = await prisma.jobRun.create({ data: { type: "source_ingest", input: { sourceId } } });
    await queues.source_ingest.add("source_ingest", { sourceId, jobRunId: jobRun.id });
    return jobRun;
  });

  app.post("/api/discovery/sources", async (req) => {
    const { query } = req.body as any;
    const results = await discoverSources(query);
    const run = await prisma.jobRun.create({ data: { type: "discovery", input: { query }, output: { results }, status: "done", startedAt: new Date(), finishedAt: new Date() } });
    await queues.discovery.add("discovery", { query, jobRunId: run.id });
    return { results };
  });
  app.post("/api/discovery/sources/add-selected", async (req) => {
    const { domains } = req.body as any;
    const created = await Promise.all((domains as string[]).map((domain) => prisma.source.upsert({ where: { domain }, update: {}, create: { name: domain.split(".")[0], domain, categoryUrls: [], includePatterns: [], excludePatterns: [] } })));
    return { count: created.length };
  });

  app.get("/api/jobs", async (req) => {
    const q = req.query as any;
    return prisma.jobRun.findMany({ where: { type: q.type, status: q.status }, orderBy: { createdAt: "desc" } });
  });
  app.get("/api/jobs/:id", async (req) => prisma.jobRun.findUnique({ where: { id: (req.params as any).id } }));

  return app;
};

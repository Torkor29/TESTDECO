import { Worker, Queue } from "bullmq";
import Redis from "ioredis";
import { PrismaClient } from "@prisma/client";
import { extractFromHtml } from "./extract";
import { runDiscovery } from "./discovery/providers";

const connection = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", { maxRetriesPerRequest: null });
const prisma = new PrismaClient();
const itemQueue = new Queue("item_extract", { connection });

const updateRun = (id: string, data: any) => prisma.jobRun.update({ where: { id }, data });

new Worker("source_scan", async (job) => {
  await updateRun(job.data.jobRunId, { status: "running", startedAt: new Date() });
  const source = await prisma.source.findUniqueOrThrow({ where: { id: job.data.sourceId } });
  const robotsUrl = `https://${source.domain}/robots.txt`;
  const robots = await fetch(robotsUrl).then((r) => r.text()).catch(() => "");
  const sitemap = robots.match(/Sitemap:\s*(\S+)/i)?.[1] || source.sitemapUrl;
  await prisma.source.update({ where: { id: source.id }, data: { meta: { robots: robots.slice(0, 500), sitemaps: sitemap ? [sitemap] : [], confidence: 0.5 }, lastScanAt: new Date() } });
  await updateRun(job.data.jobRunId, { status: "done", output: { sitemap }, finishedAt: new Date() });
}, { connection });

new Worker("source_ingest", async (job) => {
  await updateRun(job.data.jobRunId, { status: "running", startedAt: new Date() });
  const source = await prisma.source.findUniqueOrThrow({ where: { id: job.data.sourceId } });
  const urls = source.categoryUrls.slice(0, source.maxPages).length ? source.categoryUrls : [`https://${source.domain}`];
  for (const url of urls) await itemQueue.add("item_extract", { url, sourceId: source.id, jobRunId: job.data.jobRunId });
  await prisma.source.update({ where: { id: source.id }, data: { lastIngestAt: new Date() } });
  await updateRun(job.data.jobRunId, { status: "done", output: { enqueued: urls.length }, finishedAt: new Date() });
}, { connection });

new Worker("item_extract", async (job) => {
  const html = await fetch(job.data.url).then((r) => r.text()).catch(() => "<html><title>fallback</title></html>");
  const extracted = extractFromHtml(job.data.url, html);
  await prisma.item.upsert({ where: { url: extracted.url }, update: extracted, create: { ...extracted, sourceId: job.data.sourceId } as any });
}, { connection, concurrency: Number(process.env.WORKER_CONCURRENCY ?? 4) });

new Worker("discovery", async (job) => {
  await updateRun(job.data.jobRunId, { status: "running", startedAt: new Date() });
  const results = await runDiscovery(String(job.data.query));
  await updateRun(job.data.jobRunId, { status: "done", output: { results }, finishedAt: new Date() });
}, { connection });

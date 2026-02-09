import { z } from "zod";

export const itemSchema = z.object({
  id: z.string().optional(),
  url: z.string().url(),
  sourceDomain: z.string(),
  sourceId: z.string().nullable().optional(),
  title: z.string().min(1),
  shortDescription: z.string().optional().nullable(),
  longDescription: z.string().optional().nullable(),
  images: z.array(z.string().url()).default([]),
  price: z.number().optional().nullable(),
  currency: z.string().optional().nullable(),
  availability: z.string().optional().nullable(),
  dimensionsText: z.string().optional().nullable(),
  dimensionsParsed: z.any().optional().nullable(),
  colors: z.array(z.string()).default([]),
  materials: z.array(z.string()).default([]),
  notes: z.string().optional().nullable(),
  storageLocation: z.string().optional().nullable(),
  isFavorite: z.boolean().optional(),
  isPurchased: z.boolean().optional(),
  purchasedAt: z.string().datetime().optional().nullable(),
  purchasedPrice: z.number().optional().nullable(),
  quantity: z.number().int().default(1)
});

export const tagSchema = z.object({ name: z.string().min(1), color: z.string().optional().nullable() });
export const packSchema = z.object({
  name: z.string().min(1),
  theme: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  paletteColors: z.array(z.string()).default([]),
  budgetTarget: z.number().optional().nullable(),
  notes: z.string().optional().nullable()
});

export const sourceSchema = z.object({
  name: z.string().min(1),
  domain: z.string().min(1),
  baseUrl: z.string().url().optional().nullable(),
  mode: z.enum(["AUTO", "SITEMAP", "CATEGORY"]).default("AUTO"),
  sitemapUrl: z.string().url().optional().nullable(),
  categoryUrls: z.array(z.string()).default([]),
  includePatterns: z.array(z.string()).default([]),
  excludePatterns: z.array(z.string()).default([]),
  respectRobots: z.boolean().default(true),
  maxPages: z.number().int().default(500),
  rateLimitRps: z.number().default(1),
  enabled: z.boolean().default(true)
});

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20)
});

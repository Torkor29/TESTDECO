import { PrismaClient } from "@prisma/client";
import { computeUniqueKey } from "../packages/shared/src/utils";

const prisma = new PrismaClient();

async function main() {
  const tags = ["Gatsby", "Années 20", "Ballons", "Table", "Lumières", "Vintage", "Floral", "Bois", "Or", "Photobooth"];
  const createdTags = await Promise.all(tags.map((name, i) => prisma.tag.upsert({ where: { name }, update: {}, create: { name, color: ["#111827", "#D97706", "#7C3AED"][i % 3] } })));

  const sources = await Promise.all(["maisonsdumonde.com", "ikea.com", "etsy.com", "ballonrama.fr", "aosom.fr"].map((domain) => prisma.source.upsert({
    where: { domain }, update: {}, create: { name: domain.split(".")[0], domain, baseUrl: `https://${domain}`, categoryUrls: [], includePatterns: [], excludePatterns: [] }
  })));

  const items = await Promise.all(Array.from({ length: 20 }, (_, i) => {
    const domain = sources[i % sources.length].domain;
    const url = `https://${domain}/item-${i + 1}`;
    return prisma.item.upsert({
      where: { url },
      update: {},
      create: { url, sourceDomain: domain, sourceId: sources[i % sources.length].id, title: `Article déco ${i + 1}`, shortDescription: "Décoration élégante pour événement", images: [`https://picsum.photos/seed/${i}/800/600`], colors: ["gold", "white"], materials: ["metal"], uniqueKey: computeUniqueKey(domain, `Article déco ${i + 1}`, `https://picsum.photos/seed/${i}/800/600`) }
    });
  }));

  for (const item of items) {
    await prisma.itemTag.create({ data: { itemId: item.id, tagId: createdTags[Math.floor(Math.random() * createdTags.length)].id } }).catch(() => undefined);
  }

  const pack1 = await prisma.pack.create({ data: { name: "Pack Gatsby", theme: "Années 20", paletteColors: ["#000000", "#D4AF37"] } });
  const pack2 = await prisma.pack.create({ data: { name: "Pack Garden Party", theme: "Floral", paletteColors: ["#A7F3D0", "#FBCFE8"] } });
  await prisma.packItem.createMany({ data: [
    { packId: pack1.id, itemId: items[0].id, quantity: 2 },
    { packId: pack1.id, itemId: items[1].id, quantity: 1 },
    { packId: pack2.id, itemId: items[2].id, quantity: 3 }
  ], skipDuplicates: true });
}

main().finally(() => prisma.$disconnect());

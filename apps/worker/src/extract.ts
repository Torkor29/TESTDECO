import * as cheerio from "cheerio";
import { computeUniqueKey, normalizeDomain, parseDimensions, parsePrice } from "@testdeco/shared";

export const extractFromHtml = (url: string, html: string) => {
  const $ = cheerio.load(html);
  const jsonLdRaw = $('script[type="application/ld+json"]').first().text();
  let title = $("title").text().trim() || $("h1").first().text().trim();
  let shortDescription = $('meta[property="og:description"]').attr("content") || $("p").first().text().trim();
  let image = $('meta[property="og:image"]').attr("content") || $("img").first().attr("src") || "";
  let priceStr = $('meta[property="product:price:amount"]').attr("content") || "";

  if (jsonLdRaw) {
    try {
      const json = JSON.parse(jsonLdRaw);
      const product = Array.isArray(json) ? json.find((j) => j["@type"] === "Product") : json;
      title = product?.name || title;
      shortDescription = product?.description || shortDescription;
      image = Array.isArray(product?.image) ? product.image[0] : product?.image || image;
      priceStr = product?.offers?.price || priceStr;
    } catch {}
  }
  const { price, currency } = parsePrice(priceStr);
  return {
    url,
    sourceDomain: normalizeDomain(url),
    title: title || "Produit",
    shortDescription,
    longDescription: undefined,
    images: image ? [image] : [],
    price,
    currency,
    availability: $('link[itemprop="availability"]').attr("href"),
    dimensionsText: $("body").text().match(/\d+\s?(cm|mm|m)/i)?.[0],
    dimensionsParsed: parseDimensions($("body").text()),
    colors: [],
    materials: [],
    uniqueKey: computeUniqueKey(normalizeDomain(url), title || "Produit", image)
  };
};

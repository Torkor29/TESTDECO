import { describe, expect, it } from "vitest";
import { extractFromHtml } from "./extract";

describe("extract", () => {
  it("reads jsonld", () => {
    const res = extractFromHtml("https://shop.test/p", `<script type='application/ld+json'>{"@type":"Product","name":"Lampe","offers":{"price":"49,90"}}</script>`);
    expect(res.title).toBe("Lampe");
    expect(res.price).toBe(49.9);
  });
});

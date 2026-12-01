import { describe, expect, it } from "vitest";
import { filterByTag, normalizeTags, readmeExcerpt } from "@/lib/tags";

describe("tags", () => {
  it("normalizes to lowercase, deduped", () => {
    expect(normalizeTags([" School ", "school", "Bot"])).toEqual(["school", "bot"]);
  });
  it("caps at 8 tags of 24 chars", () => {
    const many = Array.from({ length: 12 }, (_, i) => `t${i}`);
    expect(normalizeTags(many)).toHaveLength(8);
    expect(normalizeTags(["x".repeat(40)])[0]).toHaveLength(24);
  });
  it("filters by tag", () => {
    const items = [{ id: 1, tags: ["bot"] }, { id: 2, tags: ["school"] }, { id: 3, tags: null }];
    expect(filterByTag(items, "bot").map((i) => i.id)).toEqual([1]);
    expect(filterByTag(items, null)).toHaveLength(3);
  });
});

describe("readmeExcerpt", () => {
  it("strips markdown", () => {
    expect(readmeExcerpt("# Hello\n\nA **bot** for [Discord](https://x).")).toBe("Hello A bot for Discord.");
  });
  it("truncates to 140 chars", () => {
    expect(readmeExcerpt("a ".repeat(200)).length).toBeLessThanOrEqual(140);
  });
});

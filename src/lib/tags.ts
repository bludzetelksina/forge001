import { supabase } from "@/integrations/supabase/client";

export const MAX_TAGS = 8;
export const MAX_TAG_LENGTH = 24;

/** Lowercase, trim, dedupe, cap at 8 tags of 24 chars. */
export function normalizeTags(input: string[]): string[] {
  const out: string[] = [];
  for (const raw of input) {
    const t = raw.trim().toLowerCase().replace(/\s+/g, "-").slice(0, MAX_TAG_LENGTH);
    if (t && !out.includes(t)) out.push(t);
    if (out.length >= MAX_TAGS) break;
  }
  return out;
}

export function filterByTag<T extends { tags?: string[] | null | undefined }>(items: T[], tag: string | null): T[] {
  if (!tag) return items;
  return items.filter((i) => (i.tags ?? []).includes(tag));
}

export function allTags(items: { tags?: string[] | null | undefined }[]): string[] {
  return [...new Set(items.flatMap((i) => i.tags ?? []))].sort();
}

/** Plain-text excerpt of a README, markdown stripped. */
export function readmeExcerpt(md: string, max = 140): string {
  const text = md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#+\s*/gm, "")
    .replace(/[*_`>~-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export async function listReadmes(projectIds: string[]): Promise<Record<string, string>> {
  if (projectIds.length === 0) return {};
  const { data, error } = await supabase
    .from("project_files")
    .select("project_id, path, content")
    .in("project_id", projectIds)
    .ilike("path", "readme.md");
  if (error) throw error;
  const map: Record<string, string> = {};
  for (const row of data ?? []) {
    const ex = readmeExcerpt(row.content ?? "");
    if (ex) map[row.project_id] = ex;
  }
  return map;
}

export async function saveTags(projectId: string, tags: string[]) {
  const { error } = await supabase.from("projects").update({ tags: normalizeTags(tags) }).eq("id", projectId);
  if (error) throw error;
}

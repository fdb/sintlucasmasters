import type { Project } from "../types";

// Columns a project card needs. Listing pages used to SELECT p.*, which pulled
// every project's bios and descriptions in both languages (≈300 KB for one
// year, more for the archive) across to the Worker only to throw them away.
export const CARD_COLUMNS = [
  "id",
  "slug",
  "student_name",
  "sort_name",
  "project_title_en",
  "project_title_nl",
  "program",
  "context",
  "academic_year",
  "thumb_image_id",
] as const;

export type ProjectCardRow = Pick<Project, (typeof CARD_COLUMNS)[number]> & {
  main_image_id: string | null;
};

// SELECT list for a card query over `projects AS p`. The first web image is
// served by idx_project_images_first (see migrations/0003_listing_indexes.sql).
export const CARD_SELECT = `${CARD_COLUMNS.map((column) => `p.${column}`).join(", ")},
    (
      SELECT cloudflare_id
      FROM project_images
      WHERE project_id = p.id AND type = 'web'
      ORDER BY sort_order ASC, id ASC
      LIMIT 1
    ) AS main_image_id`;

export type ListingFilter = {
  year?: string | null;
  programmes: readonly string[];
  context?: string | null;
};

// Published projects for a listing page, ordered by sort name.
export function buildListingQuery({ year, programmes, context }: ListingFilter): { sql: string; params: string[] } {
  const conditions = ["p.status = 'published'"];
  const params: string[] = [];
  if (year) {
    conditions.push("p.academic_year = ?");
    params.push(year);
  }
  if (programmes.length > 0) {
    conditions.push(`p.program IN (${programmes.map(() => "?").join(",")})`);
    params.push(...programmes);
  }
  if (context) {
    conditions.push("p.context = ?");
    params.push(context);
  }
  const sql = `SELECT ${CARD_SELECT}
    FROM projects p
    WHERE ${conditions.join(" AND ")}
    ORDER BY p.sort_name`;
  return { sql, params };
}

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Miniflare } from "miniflare";
import { readFileSync, readdirSync } from "node:fs";
import { app } from "./index";
import { buildListingQuery } from "./lib/listing";

describe("public listing query", () => {
  let runtime: Miniflare;
  let db: Awaited<ReturnType<Miniflare["getD1Database"]>>;

  beforeEach(async () => {
    runtime = new Miniflare({
      modules: true,
      script: "export default { fetch() { return new Response(); } }",
      compatibilityDate: "2026-03-17",
      d1Databases: ["DB"],
    });
    db = await runtime.getD1Database("DB");
    const migrations = new URL("../migrations/", import.meta.url);
    for (const file of readdirSync(migrations)
      .filter((file) => file.endsWith(".sql"))
      .sort()) {
      const statements = readFileSync(new URL(file, migrations), "utf8")
        .replace(/--[^\n]*/g, "")
        .split(";")
        .map((sql) => sql.trim())
        .filter(Boolean);
      await db.batch(statements.map((sql) => db.prepare(sql)));
    }
    await db.batch([
      db.prepare(
        `INSERT INTO projects
          (id, slug, student_name, sort_name, project_title_en, project_title_nl,
           program, context, academic_year, description_en, description_nl, private_email, status)
         VALUES ('ana', 'ana', 'Ana', 'ana', 'Sea', 'Zee', 'MA_BK', 'digital', '2025-2026',
                 'LONG-DESCRIPTION-EN', 'LONG-DESCRIPTION-NL', 'ana@example.com', 'published')`
      ),
      db.prepare(
        `INSERT INTO project_images (id, project_id, cloudflare_id, sort_order) VALUES
           ('img-b', 'ana', 'second-image', 1),
           ('img-a', 'ana', 'first-image', 0)`
      ),
    ]);
  });

  afterEach(async () => {
    await runtime.dispose();
  });

  it("renders the card with its first image", async () => {
    const response = await app.request("/nl/2025-2026/ma-bk/", { headers: { "X-Site-Override": "masters" } }, {
      DB: db,
    } as never);
    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain("Zee");
    expect(html).toContain("/first-image/thumb");
    expect(html).not.toContain("second-image");
  });

  it("reads only the columns a card needs", async () => {
    const { sql, params } = buildListingQuery({ year: "2025-2026", programmes: ["MA_BK"] });
    const row = await db
      .prepare(sql)
      .bind(...params)
      .first<Record<string, unknown>>();
    expect(row).toMatchObject({ slug: "ana", main_image_id: "first-image" });
    expect(row).not.toHaveProperty("description_en");
    expect(row).not.toHaveProperty("private_email");
  });

  it("seeks by year and reads the first image from a covering index", async () => {
    const { sql, params } = buildListingQuery({ year: "2025-2026", programmes: ["MA_BK", "PREMA_BK", "BA_FO"] });
    const { results } = await db
      .prepare(`EXPLAIN QUERY PLAN ${sql}`)
      .bind(...params)
      .all<{ detail: string }>();
    const plan = results.map((row) => row.detail).join("\n");
    expect(plan).toContain("USING INDEX idx_projects_status_year_program (status=? AND academic_year=?");
    expect(plan).toContain("USING COVERING INDEX idx_project_images_first");
  });
});

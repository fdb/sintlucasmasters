-- Indexes for the public listing queries (homepage, year, programme, archive, search).
--
-- Listing pages filter projects on status + academic_year + program and then
-- look up each project's first web image. Before this migration SQLite used
-- idx_projects_status (scanning every published project of every year) and,
-- per project, sorted its images in a temp b-tree. These two indexes let it
-- seek straight to the requested year and read the first image from the index.
CREATE INDEX IF NOT EXISTS idx_projects_status_year_program ON projects(status, academic_year, program);

-- Covers the "first web image" subquery: seek on (project_id, type), already in
-- (sort_order, id) order, cloudflare_id read from the index itself.
CREATE INDEX IF NOT EXISTS idx_project_images_first
  ON project_images(project_id, type, sort_order, id, cloudflare_id);

-- Its leading column made idx_project_images_project_id redundant.
DROP INDEX IF EXISTS idx_project_images_project_id;

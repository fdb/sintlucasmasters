import type { FC } from "hono/jsx";
import type { ProjectCardRow } from "../lib/listing";
import { getImageUrl, getStudentUrl } from "../types";
import type { ProgrammeCode } from "../sites";
import { PROGRAMME_CODES } from "../sites";
import { getProgrammeLabel } from "../lib/i18n";

type ProjectCardProps = {
  project: ProjectCardRow & { project_title?: string };
  localePrefix: "en" | "nl";
  showYear?: boolean;
  showProgramme?: boolean;
};

export const ProjectCard: FC<ProjectCardProps> = ({ project, localePrefix, showYear, showProgramme }) => {
  const imageId = project.thumb_image_id || project.main_image_id;
  const imageUrl = getImageUrl(imageId, "thumb");
  const title = project.project_title || project.project_title_nl || project.project_title_en;
  const programmeCode =
    showProgramme && project.program && (PROGRAMME_CODES as readonly string[]).includes(project.program)
      ? (project.program as ProgrammeCode)
      : null;

  return (
    <a href={getStudentUrl(project, localePrefix)} class="card">
      {imageUrl ? (
        <img src={imageUrl} alt={title} loading="lazy" class="card-image" />
      ) : (
        <div class="card-image card-image-placeholder" />
      )}
      <div class="card-body">
        <div class="card-name-row">
          <h2 class="card-title">{project.student_name}</h2>
          {programmeCode && (
            <span class="card-programme">{getProgrammeLabel(programmeCode, localePrefix).toUpperCase()}</span>
          )}
        </div>
        <p class="card-subtitle">{title}</p>
        {showYear && <span class="card-year">{project.academic_year}</span>}
      </div>
    </a>
  );
};

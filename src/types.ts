import { type ProgrammeCode, programmeToSlug } from "./sites";

// Cloudflare Worker bindings
export type Bindings = {
  DB: D1Database;
  JWT_SECRET: string;
  APP_BASE_URL: string;
  ASSETS: Fetcher;
  // Cloudflare Email Service (send_email binding)
  EMAIL: SendEmail;
  // Cloudflare Images
  CLOUDFLARE_ACCOUNT_ID: string;
  CLOUDFLARE_API_TOKEN: string;
  // Cloudflare R2
  FILES: R2Bucket;
  // E2E testing
  E2E_SKIP_AUTH?: string;
  E2E_FAKE_IMAGE_UPLOAD?: string;
  E2E_DISABLE_EMAIL?: string;
  FAKE_TRANSLATION?: string;
  // Local development
  DEV_ADMIN_EMAIL?: string;
  // AI Translation
  ANTHROPIC_API_KEY: string;
  // Workers Rate Limiting bindings (wrangler.toml [[ratelimits]]). Optional so
  // tests and scripts can run without them.
  LOGIN_IP_LIMITER?: RateLimit;
  TRANSLATE_LIMITER?: RateLimit;
  // Sentry
  SENTRY_DSN: string;
  SENTRY_HOST: string;
  SENTRY_PROJECT_ID: string;
  CF_VERSION_METADATA?: { id: string };
};

export type UserRole = "student" | "editor" | "admin";

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  created_at: string;
  last_login_at: string | null;
}

export interface Project {
  id: string;
  slug: string;
  student_name: string;
  sort_name: string;
  project_title_en: string;
  project_title_nl: string;
  project_title?: string;
  program: string | null;
  context: ContextKey;
  academic_year: string;
  bio_en: string | null;
  bio_nl: string | null;
  bio?: string | null;
  description_en: string;
  description_nl: string;
  description?: string;
  location_en: string | null;
  location_nl: string | null;
  location?: string | null;
  print_image_path: string | null;
  print_caption: string | null;
  print_description: string | null;
  print_language: "en" | "nl" | null;
  private_email: string | null;
  alumni_consent: number;
  thumb_image_id: string | null;
  tags: string | null;
  social_links: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  user_id: string | null;
}

export type ProjectWithMainImage = Project & {
  main_image_id: string | null;
};

export type ProjectImageType = "web" | "print";

export interface ProjectImage {
  id: string;
  project_id: string;
  cloudflare_id: string;
  sort_order: number;
  caption: string | null;
  type: ProjectImageType;
}

export const CONTEXT_KEYS = ["autonomous", "applied", "digital", "sociopolitical", "jewelry"] as const;
export type ContextKey = (typeof CONTEXT_KEYS)[number];

// Cloudflare Images URL helper
const CF_ACCOUNT_HASH = "7-GLn6-56OyK7JwwGe0hfg";

// Available variants:
// - thumb: 600x600 (grid cards)
// - medium: 1000w (gallery)
// - large: 1600w (detail hero)
// - xl: 2000x2000 (print/full)
// Note: 'public' and 'private' variants are NOT publicly accessible
export type ImageVariant = "thumb" | "medium" | "large" | "xl";

export function getImageUrl(imageId: string | null | undefined, variant: ImageVariant = "medium"): string | undefined {
  if (!imageId) return undefined;
  return `https://imagedelivery.net/${CF_ACCOUNT_HASH}/${imageId}/${variant}`;
}

// Generate student URL from project. The new public scheme includes the
// programme as a path segment: /:locale/:year/:programme/students/:slug/.
// Projects without a programme (legacy data) fall back to the pre-programme
// path; the server redirects those to the canonical URL when possible.
export function getStudentUrl(
  project: Pick<Project, "program" | "academic_year" | "slug">,
  localePrefix?: string
): string {
  const prefix = localePrefix ? `/${localePrefix}` : "";
  const programmeSlug = project.program ? programmeToSlug(project.program as ProgrammeCode) : null;
  if (programmeSlug) {
    return `${prefix}/${project.academic_year}/${programmeSlug}/students/${project.slug}/`;
  }
  return `${prefix}/${project.academic_year}/students/${project.slug}/`;
}

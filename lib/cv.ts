export type CvVisibilityValue = 'PUBLIC' | 'UNLISTED' | 'DRAFT';

export type CvSectionKey =
  | 'summary'
  | 'experience'
  | 'skills'
  | 'projects'
  | 'education'
  | 'certifications'
  | 'languages'
  | 'custom';

export const DEFAULT_SECTION_ORDER: CvSectionKey[] = [
  'summary',
  'experience',
  'skills',
  'projects',
  'education',
  'certifications',
  'languages',
  'custom',
];

export const SECTION_LABELS: Record<CvSectionKey, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  skills: 'Technical Skills',
  projects: 'Selected Projects',
  education: 'Education',
  certifications: 'Certifications',
  languages: 'Languages',
  custom: 'Custom Sections',
};

export interface CvLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface CvBasics {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  customLinks: CvLinkItem[];
  summary: string;
}

export interface CvExperienceItem {
  id: string;
  sourceId?: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  summary: string;
  highlights: string[];
}

export interface CvSkillGroup {
  id: string;
  sourceId?: string;
  category: string;
  items: string[];
}

export interface CvProjectItem {
  id: string;
  sourceId?: string;
  name: string;
  role: string;
  date: string;
  url: string;
  techStack: string;
  description: string;
  challenge: string;
  solution: string;
  highlights: string[];
}

export interface CvEducationItem {
  id: string;
  sourceId?: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  gpa: string;
  highlights: string[];
}

export interface CvCertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url: string;
}

export interface CvLanguageItem {
  id: string;
  name: string;
  proficiency: string;
}

export interface CvCustomItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  description: string;
  highlights: string[];
}

export interface CvCustomSection {
  id: string;
  title: string;
  items: CvCustomItem[];
}

export interface CvStyleSettings {
  marginY: number; // mm (top & bottom)
  marginX: number; // mm (left & right)
  headerPaddingBottom: number; // px
  sectionGap: number; // px
  entryGap: number; // px
  bulletGap: number; // px
  fontSize: number; // pt
  lineHeight: number; // unitless
  letterSpacing: number; // em
  headingTracking: number; // em
}

export const DEFAULT_CV_STYLE: CvStyleSettings = {
  marginY: 12,
  marginX: 14,
  headerPaddingBottom: 14,
  sectionGap: 18,
  entryGap: 12,
  bulletGap: 3,
  fontSize: 10,
  lineHeight: 1.48,
  letterSpacing: 0,
  headingTracking: 0.06,
};

export const CV_STYLE_PRESETS: Record<
  'compact' | 'balanced' | 'airy',
  { label: string; description: string; style: CvStyleSettings }
> = {
  compact: {
    label: 'Compact',
    description: 'Tight margins & spacing to fit a dense CV on one page',
    style: {
      marginY: 9,
      marginX: 11,
      headerPaddingBottom: 10,
      sectionGap: 12,
      entryGap: 8,
      bulletGap: 2,
      fontSize: 9.25,
      lineHeight: 1.36,
      letterSpacing: -0.005,
      headingTracking: 0.05,
    },
  },
  balanced: {
    label: 'Balanced',
    description: 'Default ATS proportions with comfortable reading rhythm',
    style: { ...DEFAULT_CV_STYLE },
  },
  airy: {
    label: 'Airy',
    description: 'Generous whitespace for executive or multi-page CVs',
    style: {
      marginY: 16,
      marginX: 18,
      headerPaddingBottom: 18,
      sectionGap: 24,
      entryGap: 16,
      bulletGap: 5,
      fontSize: 10.5,
      lineHeight: 1.58,
      letterSpacing: 0.005,
      headingTracking: 0.08,
    },
  },
};

export interface CvContent {
  basics: CvBasics;
  sectionOrder: CvSectionKey[];
  hiddenSections: CvSectionKey[];
  style: CvStyleSettings;
  experience: CvExperienceItem[];
  skillGroups: CvSkillGroup[];
  projects: CvProjectItem[];
  education: CvEducationItem[];
  certifications: CvCertificationItem[];
  languages: CvLanguageItem[];
  customSections: CvCustomSection[];
}

export interface CvRecord {
  id: string;
  slug: string;
  title: string;
  visibility: CvVisibilityValue;
  isDefault: boolean;
  content: CvContent;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioExperienceSource {
  id: string;
  company: string;
  role: string;
  employmentType?: string | null;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
  description: string;
  achievements?: string[] | string | null;
}

export interface PortfolioProjectSource {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  longDescription?: string | null;
  challenge?: string | null;
  solution?: string | null;
  architecture?: string | null;
  playStoreUrl?: string | null;
  appStoreUrl?: string | null;
  demoUrl?: string | null;
  githubUrl?: string | null;
  createdAt?: string;
  features?: { id: string; title: string; description: string }[];
  skills?: { skill: { id: string; name: string } }[];
}

export interface PortfolioSkillCategorySource {
  id: string;
  name: string;
  order?: number;
  skills: {
    id: string;
    name: string;
    yearsOfExp?: number | null;
    featured?: boolean;
  }[];
}

export interface PortfolioEducationSource {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location?: string | null;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
  description?: string | null;
  grade?: string | null;
}

export function createClientId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function sanitizeSlug(input: string): string {
  return String(input || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function createEmptyCvContent(): CvContent {
  return {
    basics: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
      customLinks: [],
      summary: '',
    },
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [],
    style: { ...DEFAULT_CV_STYLE },
    experience: [],
    skillGroups: [],
    projects: [],
    education: [],
    certifications: [],
    languages: [],
    customSections: [],
  };
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => (typeof item === 'string' ? item : String(item ?? ''))).filter((item) => item.trim().length > 0);
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

const VALID_SECTIONS = new Set<CvSectionKey>(DEFAULT_SECTION_ORDER);

function normalizeSectionOrder(value: unknown): CvSectionKey[] {
  const seen = new Set<CvSectionKey>();
  const result: CvSectionKey[] = [];
  if (Array.isArray(value)) {
    for (const key of value) {
      if (typeof key === 'string' && VALID_SECTIONS.has(key as CvSectionKey) && !seen.has(key as CvSectionKey)) {
        seen.add(key as CvSectionKey);
        result.push(key as CvSectionKey);
      }
    }
  }
  for (const fallback of DEFAULT_SECTION_ORDER) {
    if (!seen.has(fallback)) {
      result.push(fallback);
    }
  }
  return result;
}

function normalizeHiddenSections(value: unknown): CvSectionKey[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<CvSectionKey>();
  const result: CvSectionKey[] = [];
  for (const key of value) {
    if (typeof key === 'string' && VALID_SECTIONS.has(key as CvSectionKey) && !seen.has(key as CvSectionKey)) {
      seen.add(key as CvSectionKey);
      result.push(key as CvSectionKey);
    }
  }
  return result;
}

function clampNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number
): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function normalizeCvStyle(raw: unknown): CvStyleSettings {
  const obj = asRecord(raw);
  return {
    marginY: clampNumber(obj.marginY, DEFAULT_CV_STYLE.marginY, 6, 24),
    marginX: clampNumber(obj.marginX, DEFAULT_CV_STYLE.marginX, 8, 26),
    headerPaddingBottom: clampNumber(
      obj.headerPaddingBottom,
      DEFAULT_CV_STYLE.headerPaddingBottom,
      6,
      28
    ),
    sectionGap: clampNumber(obj.sectionGap, DEFAULT_CV_STYLE.sectionGap, 8, 32),
    entryGap: clampNumber(obj.entryGap, DEFAULT_CV_STYLE.entryGap, 4, 24),
    bulletGap: clampNumber(obj.bulletGap, DEFAULT_CV_STYLE.bulletGap, 0, 10),
    fontSize: clampNumber(obj.fontSize, DEFAULT_CV_STYLE.fontSize, 8.5, 11.5),
    lineHeight: clampNumber(
      obj.lineHeight,
      DEFAULT_CV_STYLE.lineHeight,
      1.2,
      1.8
    ),
    letterSpacing: clampNumber(
      obj.letterSpacing,
      DEFAULT_CV_STYLE.letterSpacing,
      -0.02,
      0.06
    ),
    headingTracking: clampNumber(
      obj.headingTracking,
      DEFAULT_CV_STYLE.headingTracking,
      0,
      0.16
    ),
  };
}

export function normalizeCvContent(raw: unknown): CvContent {
  const root = asRecord(raw);
  const basicsRaw = asRecord(root.basics);

  const customLinks: CvLinkItem[] = Array.isArray(basicsRaw.customLinks)
    ? basicsRaw.customLinks.map((entry) => {
        const obj = asRecord(entry);
        return {
          id: asOptionalString(obj.id) || createClientId(),
          label: asString(obj.label),
          url: asString(obj.url),
        };
      })
    : [];

  const experience: CvExperienceItem[] = Array.isArray(root.experience)
    ? root.experience.map((entry) => {
        const obj = asRecord(entry);
        return {
          id: asOptionalString(obj.id) || createClientId(),
          sourceId: asOptionalString(obj.sourceId),
          company: asString(obj.company),
          role: asString(obj.role),
          location: asString(obj.location),
          startDate: asString(obj.startDate),
          endDate: asString(obj.endDate),
          isCurrent: Boolean(obj.isCurrent),
          summary: asString(obj.summary),
          highlights: asStringArray(obj.highlights),
        };
      })
    : [];

  const skillGroups: CvSkillGroup[] = Array.isArray(root.skillGroups)
    ? root.skillGroups.map((entry) => {
        const obj = asRecord(entry);
        return {
          id: asOptionalString(obj.id) || createClientId(),
          sourceId: asOptionalString(obj.sourceId),
          category: asString(obj.category),
          items: asStringArray(obj.items),
        };
      })
    : [];

  const projects: CvProjectItem[] = Array.isArray(root.projects)
    ? root.projects.map((entry) => {
        const obj = asRecord(entry);
        return {
          id: asOptionalString(obj.id) || createClientId(),
          sourceId: asOptionalString(obj.sourceId),
          name: asString(obj.name),
          role: asString(obj.role),
          date: asString(obj.date),
          url: asString(obj.url),
          techStack: asString(obj.techStack),
          description: asString(obj.description),
          challenge: asString(obj.challenge),
          solution: asString(obj.solution),
          highlights: asStringArray(obj.highlights),
        };
      })
    : [];

  const education: CvEducationItem[] = Array.isArray(root.education)
    ? root.education.map((entry) => {
        const obj = asRecord(entry);
        return {
          id: asOptionalString(obj.id) || createClientId(),
          sourceId: asOptionalString(obj.sourceId),
          institution: asString(obj.institution),
          degree: asString(obj.degree),
          fieldOfStudy: asString(obj.fieldOfStudy),
          location: asString(obj.location),
          startDate: asString(obj.startDate),
          endDate: asString(obj.endDate),
          isCurrent: Boolean(obj.isCurrent),
          gpa: asString(obj.gpa),
          highlights: asStringArray(obj.highlights),
        };
      })
    : [];

  const certifications: CvCertificationItem[] = Array.isArray(root.certifications)
    ? root.certifications.map((entry) => {
        const obj = asRecord(entry);
        return {
          id: asOptionalString(obj.id) || createClientId(),
          name: asString(obj.name),
          issuer: asString(obj.issuer),
          date: asString(obj.date),
          url: asString(obj.url),
        };
      })
    : [];

  const languages: CvLanguageItem[] = Array.isArray(root.languages)
    ? root.languages.map((entry) => {
        const obj = asRecord(entry);
        return {
          id: asOptionalString(obj.id) || createClientId(),
          name: asString(obj.name),
          proficiency: asString(obj.proficiency),
        };
      })
    : [];

  const customSections: CvCustomSection[] = Array.isArray(root.customSections)
    ? root.customSections.map((entry) => {
        const obj = asRecord(entry);
        const items: CvCustomItem[] = Array.isArray(obj.items)
          ? obj.items.map((item) => {
              const itemObj = asRecord(item);
              return {
                id: asOptionalString(itemObj.id) || createClientId(),
                title: asString(itemObj.title),
                subtitle: asString(itemObj.subtitle),
                date: asString(itemObj.date),
                description: asString(itemObj.description),
                highlights: asStringArray(itemObj.highlights),
              };
            })
          : [];
        return {
          id: asOptionalString(obj.id) || createClientId(),
          title: asString(obj.title),
          items,
        };
      })
    : [];

  return {
    basics: {
      fullName: asString(basicsRaw.fullName),
      headline: asString(basicsRaw.headline),
      email: asString(basicsRaw.email),
      phone: asString(basicsRaw.phone),
      location: asString(basicsRaw.location),
      website: asString(basicsRaw.website),
      linkedin: asString(basicsRaw.linkedin),
      github: asString(basicsRaw.github),
      customLinks,
      summary: asString(basicsRaw.summary),
    },
    sectionOrder: normalizeSectionOrder(root.sectionOrder),
    hiddenSections: normalizeHiddenSections(root.hiddenSections),
    style: normalizeCvStyle(root.style),
    experience,
    skillGroups,
    projects,
    education,
    certifications,
    languages,
    customSections,
  };
}

export function formatPortfolioDate(dateInput?: string | Date | null): string {
  if (!dateInput) return '';
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function mapPortfolioExperienceToCv(
  exp: PortfolioExperienceSource,
  existingId?: string
): CvExperienceItem {
  let highlights: string[] = [];
  if (Array.isArray(exp.achievements)) {
    highlights = exp.achievements.map((item) => String(item).trim()).filter(Boolean);
  } else if (typeof exp.achievements === 'string' && exp.achievements.trim()) {
    try {
      const parsed = JSON.parse(exp.achievements);
      if (Array.isArray(parsed)) {
        highlights = parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      highlights = exp.achievements
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
    }
  }

  return {
    id: existingId || createClientId(),
    sourceId: exp.id,
    company: exp.company || '',
    role: exp.role || '',
    location: exp.location || '',
    startDate: formatPortfolioDate(exp.startDate),
    endDate: exp.isCurrent ? '' : formatPortfolioDate(exp.endDate),
    isCurrent: Boolean(exp.isCurrent),
    summary: exp.description || '',
    highlights,
  };
}

function collapseBulletText(value?: string | null): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

export function mapPortfolioProjectToCv(
  project: PortfolioProjectSource,
  existingId?: string
): CvProjectItem {
  const bestUrl =
    project.playStoreUrl ||
    project.appStoreUrl ||
    project.demoUrl ||
    project.githubUrl ||
    '';

  const techStack = Array.isArray(project.skills)
    ? project.skills
        .map((s) => s.skill?.name)
        .filter(Boolean)
        .join(', ')
    : '';

  const challenge = collapseBulletText(project.challenge);
  const solution = collapseBulletText(project.solution);

  // Import problem/challenge and solution as their own single bullet points.
  // Keep additional highlights clean for manual details unless neither exists.
  const highlights =
    !challenge && !solution && Array.isArray(project.features)
      ? project.features
          .map((f) => {
            const title = f.title?.trim();
            const desc = f.description?.trim();
            if (title && desc) return `${title}: ${desc}`;
            return title || desc || '';
          })
          .filter(Boolean)
      : [];

  return {
    id: existingId || createClientId(),
    sourceId: project.id,
    name: project.title || '',
    role: project.architecture || '',
    date: project.createdAt ? new Date(project.createdAt).getFullYear().toString() : '',
    url: bestUrl,
    techStack,
    description: project.description || project.tagline || '',
    challenge,
    solution,
    highlights,
  };
}

export function mapPortfolioSkillCategoryToCv(
  category: PortfolioSkillCategorySource,
  selectedSkillIds?: Set<string>,
  existingId?: string
): CvSkillGroup {
  const skills = Array.isArray(category.skills) ? category.skills : [];
  const chosen = selectedSkillIds
    ? skills.filter((s) => selectedSkillIds.has(s.id))
    : skills;

  return {
    id: existingId || createClientId(),
    sourceId: category.id,
    category: category.name || '',
    items: chosen.map((s) => s.name.trim()).filter(Boolean),
  };
}

export function mapPortfolioEducationToCv(
  ed: PortfolioEducationSource,
  existingId?: string
): CvEducationItem {
  const highlights = ed.description
    ? ed.description
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  return {
    id: existingId || createClientId(),
    sourceId: ed.id,
    institution: ed.institution || '',
    degree: ed.degree || '',
    fieldOfStudy: ed.fieldOfStudy || '',
    location: ed.location || '',
    startDate: formatPortfolioDate(ed.startDate),
    endDate: ed.isCurrent ? '' : formatPortfolioDate(ed.endDate),
    isCurrent: Boolean(ed.isCurrent),
    gpa: ed.grade || '',
    highlights,
  };
}

export function formatDisplayUrl(url: string): string {
  return url.trim().replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

export function normalizeExternalHref(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

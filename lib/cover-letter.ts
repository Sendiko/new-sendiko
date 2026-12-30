import type { CvBasics, CvVisibilityValue } from '@/lib/cv';
import { createClientId, sanitizeSlug } from '@/lib/cv';

export { createClientId, sanitizeSlug };

export interface CoverLetterSender {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
}

export interface CoverLetterRecipient {
  hiringManager: string;
  recipientTitle: string;
  company: string;
  companyLocation: string;
}

export interface CoverLetterMeta {
  date: string;
  targetRole: string;
  referenceCode: string;
}

export interface CoverLetterParagraph {
  id: string;
  text: string;
}

export interface CoverLetterBody {
  subjectLine: string;
  salutation: string;
  opening: string;
  bodyParagraphs: CoverLetterParagraph[];
  highlights: string[];
  closing: string;
  signOff: string;
  signatureName: string;
}

export interface CoverLetterOptions {
  showSubjectLine: boolean;
  showHighlights: boolean;
  showHeader: boolean;
}

export interface CoverLetterContent {
  sender: CoverLetterSender;
  recipient: CoverLetterRecipient;
  meta: CoverLetterMeta;
  letter: CoverLetterBody;
  options: CoverLetterOptions;
}

export interface LinkedCvSummary {
  id: string;
  slug: string;
  title: string;
  visibility: CvVisibilityValue;
}

export interface CoverLetterRecord {
  id: string;
  slug: string;
  title: string;
  company: string | null;
  role: string | null;
  visibility: CvVisibilityValue;
  cvId: string | null;
  cv: LinkedCvSummary | null;
  content: CoverLetterContent;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileSenderSource {
  name?: string | null;
  headline?: string | null;
  email?: string | null;
  location?: string | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
}

export function formatTodayDate(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function createEmptyCoverLetterContent(): CoverLetterContent {
  return {
    sender: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      website: '',
      linkedin: '',
      github: '',
    },
    recipient: {
      hiringManager: '',
      recipientTitle: '',
      company: '',
      companyLocation: '',
    },
    meta: {
      date: formatTodayDate(),
      targetRole: '',
      referenceCode: '',
    },
    letter: {
      subjectLine: '',
      salutation: 'Dear Hiring Team,',
      opening: '',
      bodyParagraphs: [{ id: createClientId(), text: '' }],
      highlights: [],
      closing: '',
      signOff: 'Sincerely,',
      signatureName: '',
    },
    options: {
      showSubjectLine: true,
      showHighlights: false,
      showHeader: true,
    },
  };
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : undefined;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item : String(item ?? '')))
    .filter((item) => item.trim().length > 0);
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

export function normalizeCoverLetterContent(raw: unknown): CoverLetterContent {
  const root = asRecord(raw);
  const senderRaw = asRecord(root.sender);
  const recipientRaw = asRecord(root.recipient);
  const metaRaw = asRecord(root.meta);
  const letterRaw = asRecord(root.letter);
  const optionsRaw = asRecord(root.options);

  const bodyParagraphs: CoverLetterParagraph[] = Array.isArray(
    letterRaw.bodyParagraphs
  )
    ? letterRaw.bodyParagraphs.map((entry) => {
        if (typeof entry === 'string') {
          return { id: createClientId(), text: entry };
        }
        const obj = asRecord(entry);
        return {
          id: asOptionalString(obj.id) || createClientId(),
          text: asString(obj.text),
        };
      })
    : [];

  return {
    sender: {
      fullName: asString(senderRaw.fullName),
      headline: asString(senderRaw.headline),
      email: asString(senderRaw.email),
      phone: asString(senderRaw.phone),
      location: asString(senderRaw.location),
      website: asString(senderRaw.website),
      linkedin: asString(senderRaw.linkedin),
      github: asString(senderRaw.github),
    },
    recipient: {
      hiringManager: asString(recipientRaw.hiringManager),
      recipientTitle: asString(recipientRaw.recipientTitle),
      company: asString(recipientRaw.company),
      companyLocation: asString(recipientRaw.companyLocation),
    },
    meta: {
      date: asString(metaRaw.date),
      targetRole: asString(metaRaw.targetRole),
      referenceCode: asString(metaRaw.referenceCode),
    },
    letter: {
      subjectLine: asString(letterRaw.subjectLine),
      salutation: asString(letterRaw.salutation) || 'Dear Hiring Team,',
      opening: asString(letterRaw.opening),
      bodyParagraphs,
      highlights: asStringArray(letterRaw.highlights),
      closing: asString(letterRaw.closing),
      signOff: asString(letterRaw.signOff) || 'Sincerely,',
      signatureName: asString(letterRaw.signatureName),
    },
    options: {
      showSubjectLine: asBoolean(optionsRaw.showSubjectLine, true),
      showHighlights: asBoolean(optionsRaw.showHighlights, false),
      showHeader: asBoolean(optionsRaw.showHeader, true),
    },
  };
}

export function mapCvBasicsToSender(basics: Partial<CvBasics>): CoverLetterSender {
  return {
    fullName: asString(basics.fullName),
    headline: asString(basics.headline),
    email: asString(basics.email),
    phone: asString(basics.phone),
    location: asString(basics.location),
    website: asString(basics.website),
    linkedin: asString(basics.linkedin),
    github: asString(basics.github),
  };
}

export function mapProfileToSender(
  profile: ProfileSenderSource,
  existing?: Partial<CoverLetterSender>
): CoverLetterSender {
  return {
    fullName: profile.name?.trim() || existing?.fullName || '',
    headline: profile.headline?.trim() || existing?.headline || '',
    email: profile.email?.trim() || existing?.email || '',
    phone: existing?.phone || '',
    location: profile.location?.trim() || existing?.location || '',
    website: existing?.website || '',
    linkedin: profile.linkedinUrl?.trim() || existing?.linkedin || '',
    github: profile.githubUrl?.trim() || existing?.github || '',
  };
}

export function countCoverLetterWords(content: CoverLetterContent): number {
  const { letter, options } = content;
  const parts: string[] = [
    letter.opening,
    ...letter.bodyParagraphs.map((p) => p.text),
    letter.closing,
  ];
  if (options.showHighlights) {
    parts.push(...letter.highlights);
  }
  const combined = parts.join(' ').trim();
  if (!combined) return 0;
  return combined.split(/\s+/).filter(Boolean).length;
}

export function formatCoverLetterPlainText(content: CoverLetterContent): string {
  const { sender, recipient, meta, letter, options } = content;
  const blocks: string[] = [];

  // Optional header contact lines
  if (options.showHeader) {
    const headerLines: string[] = [];
    if (sender.fullName.trim()) headerLines.push(sender.fullName.trim());
    if (sender.headline.trim()) headerLines.push(sender.headline.trim());
    const contactLine = [
      sender.location.trim(),
      sender.email.trim(),
      sender.phone.trim(),
      sender.website.trim(),
      sender.linkedin.trim(),
      sender.github.trim(),
    ]
      .filter(Boolean)
      .join(' | ');
    if (contactLine) headerLines.push(contactLine);
    if (headerLines.length > 0) blocks.push(headerLines.join('\n'));
  }

  // Date
  if (meta.date.trim()) {
    blocks.push(meta.date.trim());
  }

  // Recipient block
  const recipientLines = [
    recipient.hiringManager.trim(),
    recipient.recipientTitle.trim(),
    recipient.company.trim(),
    recipient.companyLocation.trim(),
  ].filter(Boolean);
  if (recipientLines.length > 0) {
    blocks.push(recipientLines.join('\n'));
  }

  // Subject / Reference
  if (options.showSubjectLine) {
    const subjectParts: string[] = [];
    if (letter.subjectLine.trim()) {
      subjectParts.push(`RE: ${letter.subjectLine.trim()}`);
    } else if (meta.targetRole.trim()) {
      subjectParts.push(`RE: Application for ${meta.targetRole.trim()}`);
    }
    if (meta.referenceCode.trim()) {
      subjectParts.push(`Ref: ${meta.referenceCode.trim()}`);
    }
    if (subjectParts.length > 0) {
      blocks.push(subjectParts.join(' — '));
    }
  }

  // Salutation
  if (letter.salutation.trim()) {
    blocks.push(letter.salutation.trim());
  }

  // Opening
  if (letter.opening.trim()) {
    blocks.push(letter.opening.trim());
  }

  // Body paragraphs
  for (const para of letter.bodyParagraphs) {
    if (para.text.trim()) {
      blocks.push(para.text.trim());
    }
  }

  // Optional highlights
  const cleanHighlights = letter.highlights
    .map((item) => item.trim())
    .filter(Boolean);
  if (options.showHighlights && cleanHighlights.length > 0) {
    blocks.push(cleanHighlights.map((item) => `• ${item}`).join('\n'));
  }

  // Closing
  if (letter.closing.trim()) {
    blocks.push(letter.closing.trim());
  }

  // Sign-off + signature name
  const signOffLines: string[] = [];
  if (letter.signOff.trim()) signOffLines.push(letter.signOff.trim());
  const sigName = letter.signatureName.trim() || sender.fullName.trim();
  if (sigName) signOffLines.push(sigName);
  if (signOffLines.length > 0) {
    blocks.push(signOffLines.join('\n'));
  }

  return blocks.join('\n\n');
}

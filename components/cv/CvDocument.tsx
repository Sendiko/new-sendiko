import type { CSSProperties } from 'react';
import type { CvContent, CvSectionKey } from '@/lib/cv';
import {
  DEFAULT_CV_STYLE,
  formatDisplayUrl,
  normalizeExternalHref,
} from '@/lib/cv';

interface CvDocumentProps {
  content: CvContent;
  previewEmptyHint?: boolean;
  applyPrintPageMargins?: boolean;
}

function formatDateRange(
  startDate: string,
  endDate: string,
  isCurrent: boolean
): string {
  const start = startDate.trim();
  const end = isCurrent ? 'Present' : endDate.trim();
  if (start && end) return `${start} – ${end}`;
  if (start) return start;
  if (end) return end;
  return '';
}

function renderLabeledProjectBullet(
  defaultLabel: 'Challenge' | 'Solution',
  rawText: string
) {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  const prefixPattern =
    defaultLabel === 'Challenge'
      ? /^(challenge|problem)\s*:\s*(.*)$/i
      : /^(solution)\s*:\s*(.*)$/i;
  const match = cleaned.match(prefixPattern);

  if (match) {
    const label =
      match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
    const rest = match[2].trim();
    return (
      <>
        <strong className="font-semibold text-[#111111]">{label}:</strong>
        {rest ? ` ${rest}` : ''}
      </>
    );
  }

  return (
    <>
      <strong className="font-semibold text-[#111111]">{defaultLabel}:</strong>{' '}
      {cleaned}
    </>
  );
}

export default function CvDocument({
  content,
  previewEmptyHint = false,
  applyPrintPageMargins = true,
}: CvDocumentProps) {
  const { basics } = content;
  const style = content.style ?? DEFAULT_CV_STYLE;
  const hidden = new Set<CvSectionKey>(content.hiddenSections || []);

  const sheetCssVars = {
    '--cv-margin-y': `${style.marginY}mm`,
    '--cv-margin-x': `${style.marginX}mm`,
    '--cv-header-pb': `${style.headerPaddingBottom}px`,
    '--cv-section-gap': `${style.sectionGap}px`,
    '--cv-entry-gap': `${style.entryGap}px`,
    '--cv-bullet-gap': `${style.bulletGap}px`,
    '--cv-font-size': `${style.fontSize}pt`,
    '--cv-line-height': `${style.lineHeight}`,
    '--cv-letter-spacing': `${style.letterSpacing}em`,
    '--cv-heading-tracking': `${style.headingTracking}em`,
  } as CSSProperties;

  const contactItems: { key: string; text: string; href?: string }[] = [];
  if (basics.location.trim()) {
    contactItems.push({ key: 'location', text: basics.location.trim() });
  }
  if (basics.email.trim()) {
    contactItems.push({
      key: 'email',
      text: basics.email.trim(),
      href: `mailto:${basics.email.trim()}`,
    });
  }
  if (basics.phone.trim()) {
    contactItems.push({
      key: 'phone',
      text: basics.phone.trim(),
      href: `tel:${basics.phone.replace(/\s+/g, '')}`,
    });
  }
  if (basics.website.trim()) {
    contactItems.push({
      key: 'website',
      text: formatDisplayUrl(basics.website),
      href: normalizeExternalHref(basics.website),
    });
  }
  if (basics.linkedin.trim()) {
    contactItems.push({
      key: 'linkedin',
      text: formatDisplayUrl(basics.linkedin),
      href: normalizeExternalHref(basics.linkedin),
    });
  }
  if (basics.github.trim()) {
    contactItems.push({
      key: 'github',
      text: formatDisplayUrl(basics.github),
      href: normalizeExternalHref(basics.github),
    });
  }
  for (const link of basics.customLinks) {
    if (link.url.trim()) {
      contactItems.push({
        key: link.id,
        text: link.label.trim() || formatDisplayUrl(link.url),
        href: normalizeExternalHref(link.url),
      });
    }
  }

  const hasAnyContent =
    Boolean(basics.fullName.trim()) ||
    Boolean(basics.headline.trim()) ||
    Boolean(basics.summary.trim()) ||
    contactItems.length > 0 ||
    content.experience.length > 0 ||
    content.skillGroups.length > 0 ||
    content.projects.length > 0 ||
    content.education.length > 0 ||
    content.certifications.length > 0 ||
    content.languages.length > 0 ||
    content.customSections.length > 0;

  const renderSection = (key: CvSectionKey) => {
    if (hidden.has(key)) return null;

    switch (key) {
      case 'summary': {
        if (!basics.summary.trim()) return null;
        return (
          <section key="summary" className="cv-section">
            <h2 className="cv-section-heading">Summary</h2>
            <p className="text-[calc(var(--cv-font-size)*1.03)] leading-[var(--cv-line-height)] text-[#222222] whitespace-pre-line">
              {basics.summary.trim()}
            </p>
          </section>
        );
      }

      case 'experience': {
        const items = content.experience.filter(
          (item) =>
            item.role.trim() ||
            item.company.trim() ||
            item.summary.trim() ||
            item.highlights.length > 0
        );
        if (items.length === 0) return null;

        return (
          <section key="experience" className="cv-section">
            <h2 className="cv-section-heading">Experience</h2>
            <div className="flex flex-col gap-[var(--cv-entry-gap)]">
              {items.map((exp) => {
                const dateRange = formatDateRange(
                  exp.startDate,
                  exp.endDate,
                  exp.isCurrent
                );
                return (
                  <div key={exp.id} className="cv-entry space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                      <h3 className="text-[calc(var(--cv-font-size)*1.1)] font-bold text-[#111111] leading-snug">
                        {exp.role || 'Role'}
                        {exp.company.trim() ? (
                          <span className="font-semibold text-[#333333]">
                            {' '}
                            — {exp.company.trim()}
                          </span>
                        ) : null}
                      </h3>
                      {dateRange ? (
                        <span className="text-[calc(var(--cv-font-size)*0.95)] font-medium text-[#444444] tabular-nums shrink-0">
                          {dateRange}
                        </span>
                      ) : null}
                    </div>

                    {exp.location.trim() ? (
                      <p className="text-[calc(var(--cv-font-size)*0.95)] text-[#555555]">
                        {exp.location.trim()}
                      </p>
                    ) : null}

                    {exp.summary.trim() ? (
                      <p className="text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222] pt-0.5 whitespace-pre-line">
                        {exp.summary.trim()}
                      </p>
                    ) : null}

                    {exp.highlights.length > 0 ? (
                      <ul className="list-disc pl-4 flex flex-col gap-[var(--cv-bullet-gap)] pt-0.5 text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222]">
                        {exp.highlights.map((bullet, idx) => (
                          <li key={`${exp.id}-h-${idx}`}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 'skills': {
        const groups = content.skillGroups.filter(
          (g) => g.category.trim() || g.items.length > 0
        );
        if (groups.length === 0) return null;

        return (
          <section key="skills" className="cv-section">
            <h2 className="cv-section-heading">Skills</h2>
            <div className="flex flex-col gap-[var(--cv-bullet-gap)] text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222]">
              {groups.map((group) => (
                <p key={group.id} className="cv-entry">
                  {group.category.trim() ? (
                    <strong className="font-semibold text-[#111111]">
                      {group.category.trim()}:{' '}
                    </strong>
                  ) : null}
                  <span>{group.items.join(', ')}</span>
                </p>
              ))}
            </div>
          </section>
        );
      }

      case 'projects': {
        const items = content.projects.filter(
          (p) =>
            p.name.trim() ||
            p.description.trim() ||
            p.challenge.trim() ||
            p.solution.trim() ||
            p.highlights.length > 0
        );
        if (items.length === 0) return null;

        return (
          <section key="projects" className="cv-section">
            <h2 className="cv-section-heading">Projects</h2>
            <div className="flex flex-col gap-[var(--cv-entry-gap)]">
              {items.map((proj) => {
                const challengeText = proj.challenge.replace(/\s+/g, ' ').trim();
                const solutionText = proj.solution.replace(/\s+/g, ' ').trim();
                const hasBullets =
                  Boolean(challengeText) ||
                  Boolean(solutionText) ||
                  proj.highlights.length > 0;

                return (
                  <div key={proj.id} className="cv-entry space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <h3 className="text-[calc(var(--cv-font-size)*1.075)] font-bold text-[#111111] leading-snug">
                          {proj.name || 'Project'}
                        </h3>
                        {proj.role.trim() ? (
                          <span className="text-[calc(var(--cv-font-size)*0.95)] font-medium text-[#444444]">
                            | {proj.role.trim()}
                          </span>
                        ) : null}
                      </div>
                      {proj.date.trim() ? (
                        <span className="text-[calc(var(--cv-font-size)*0.95)] font-medium text-[#444444] tabular-nums shrink-0">
                          {proj.date.trim()}
                        </span>
                      ) : null}
                    </div>

                    {(proj.techStack.trim() || proj.url.trim()) ? (
                      <p className="text-[calc(var(--cv-font-size)*0.95)] text-[#444444] flex flex-wrap gap-x-3 gap-y-0.5">
                        {proj.techStack.trim() ? (
                          <span>
                            <strong className="font-semibold text-[#222222]">
                              Tech:
                            </strong>{' '}
                            {proj.techStack.trim()}
                          </span>
                        ) : null}
                        {proj.url.trim() ? (
                          <a
                            href={normalizeExternalHref(proj.url)}
                            target="_blank"
                            rel="noreferrer"
                            className="underline decoration-[#999999] underline-offset-2 text-[#111111]"
                          >
                            {formatDisplayUrl(proj.url)}
                          </a>
                        ) : null}
                      </p>
                    ) : null}

                    {proj.description.trim() ? (
                      <p className="text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222] whitespace-pre-line">
                        {proj.description.trim()}
                      </p>
                    ) : null}

                    {hasBullets ? (
                      <ul className="list-disc pl-4 flex flex-col gap-[var(--cv-bullet-gap)] pt-0.5 text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222]">
                        {challengeText ? (
                          <li key={`${proj.id}-challenge`}>
                            {renderLabeledProjectBullet(
                              'Challenge',
                              challengeText
                            )}
                          </li>
                        ) : null}
                        {solutionText ? (
                          <li key={`${proj.id}-solution`}>
                            {renderLabeledProjectBullet(
                              'Solution',
                              solutionText
                            )}
                          </li>
                        ) : null}
                        {proj.highlights.map((bullet, idx) => (
                          <li key={`${proj.id}-h-${idx}`}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 'education': {
        const items = content.education.filter(
          (ed) => ed.institution.trim() || ed.degree.trim()
        );
        if (items.length === 0) return null;

        return (
          <section key="education" className="cv-section">
            <h2 className="cv-section-heading">Education</h2>
            <div className="flex flex-col gap-[var(--cv-entry-gap)]">
              {items.map((ed) => {
                const dateRange = formatDateRange(
                  ed.startDate,
                  ed.endDate,
                  ed.isCurrent
                );
                const degreeLine = [ed.degree.trim(), ed.fieldOfStudy.trim()]
                  .filter(Boolean)
                  .join(' in ');
                return (
                  <div key={ed.id} className="cv-entry space-y-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                      <h3 className="text-[calc(var(--cv-font-size)*1.075)] font-bold text-[#111111]">
                        {ed.institution || 'Institution'}
                      </h3>
                      {dateRange ? (
                        <span className="text-[calc(var(--cv-font-size)*0.95)] font-medium text-[#444444] tabular-nums shrink-0">
                          {dateRange}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-[var(--cv-font-size)] text-[#222222]">
                      <span>
                        {degreeLine}
                        {ed.gpa.trim() ? ` • ${ed.gpa.trim()}` : ''}
                      </span>
                      {ed.location.trim() ? (
                        <span className="text-[calc(var(--cv-font-size)*0.95)] text-[#555555]">
                          {ed.location.trim()}
                        </span>
                      ) : null}
                    </div>

                    {ed.highlights.length > 0 ? (
                      <ul className="list-disc pl-4 flex flex-col gap-[var(--cv-bullet-gap)] pt-1 text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222]">
                        {ed.highlights.map((bullet, idx) => (
                          <li key={`${ed.id}-h-${idx}`}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        );
      }

      case 'certifications': {
        const items = content.certifications.filter((c) => c.name.trim());
        if (items.length === 0) return null;

        return (
          <section key="certifications" className="cv-section">
            <h2 className="cv-section-heading">Certifications</h2>
            <ul className="flex flex-col gap-[var(--cv-bullet-gap)] text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222]">
              {items.map((cert) => (
                <li
                  key={cert.id}
                  className="cv-entry flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5"
                >
                  <div>
                    <span className="font-semibold text-[#111111]">
                      {cert.url.trim() ? (
                        <a
                          href={normalizeExternalHref(cert.url)}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-[#999999] underline-offset-2"
                        >
                          {cert.name.trim()}
                        </a>
                      ) : (
                        cert.name.trim()
                      )}
                    </span>
                    {cert.issuer.trim() ? (
                      <span className="text-[#444444]">
                        {' '}
                        — {cert.issuer.trim()}
                      </span>
                    ) : null}
                  </div>
                  {cert.date.trim() ? (
                    <span className="text-[9.5pt] text-[#444444] tabular-nums shrink-0">
                      {cert.date.trim()}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        );
      }

      case 'languages': {
        const items = content.languages.filter((l) => l.name.trim());
        if (items.length === 0) return null;

        return (
          <section key="languages" className="cv-section">
            <h2 className="cv-section-heading">Languages</h2>
            <p className="text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222]">
              {items
                .map((lang) =>
                  lang.proficiency.trim()
                    ? `${lang.name.trim()} (${lang.proficiency.trim()})`
                    : lang.name.trim()
                )
                .join('  •  ')}
            </p>
          </section>
        );
      }

      case 'custom': {
        const sections = content.customSections.filter(
          (sec) => sec.title.trim() && sec.items.length > 0
        );
        if (sections.length === 0) return null;

        return (
          <div key="custom" className="flex flex-col gap-[var(--cv-section-gap)]">
            {sections.map((sec) => (
              <section key={sec.id} className="cv-section">
                <h2 className="cv-section-heading">{sec.title.trim()}</h2>
                <div className="flex flex-col gap-[var(--cv-entry-gap)]">
                  {sec.items.map((item) => (
                    <div key={item.id} className="cv-entry space-y-0.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                        <h3 className="text-[calc(var(--cv-font-size)*1.05)] font-bold text-[#111111]">
                          {item.title}
                          {item.subtitle.trim() ? (
                            <span className="font-normal text-[#444444]">
                              {' '}
                              — {item.subtitle.trim()}
                            </span>
                          ) : null}
                        </h3>
                        {item.date.trim() ? (
                          <span className="text-[calc(var(--cv-font-size)*0.95)] text-[#444444] tabular-nums shrink-0">
                            {item.date.trim()}
                          </span>
                        ) : null}
                      </div>

                      {item.description.trim() ? (
                        <p className="text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222] whitespace-pre-line">
                          {item.description.trim()}
                        </p>
                      ) : null}

                      {item.highlights.length > 0 ? (
                        <ul className="list-disc pl-4 flex flex-col gap-[var(--cv-bullet-gap)] pt-0.5 text-[var(--cv-font-size)] leading-[var(--cv-line-height)] text-[#222222]">
                          {item.highlights.map((bullet, idx) => (
                            <li key={`${item.id}-h-${idx}`}>{bullet}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        );
      }

      default:
        return null;
    }
  };

  if (!hasAnyContent && previewEmptyHint) {
    return (
      <article className="cv-sheet bg-white text-[#111111] border border-[var(--border-hairline)] w-full max-w-[210mm] min-h-[297mm] mx-auto px-8 sm:px-12 py-12 flex items-center justify-center">
        <div className="text-center space-y-2 max-w-[42ch]">
          <p className="font-display font-bold text-lg text-[#111111]">
            Start building your CV
          </p>
          <p className="text-sm text-[#555555]">
            Fill in your header details on the left or cherry-pick work
            experience and projects from your portfolio. The live ATS preview
            updates as you type.
          </p>
        </div>
      </article>
    );
  }

  return (
    <>
      {applyPrintPageMargins ? (
        <style>{`@media print { @page { size: A4; margin: ${style.marginY}mm ${style.marginX}mm; } }`}</style>
      ) : null}
      <article
        className="cv-sheet bg-white text-[#111111] border border-[var(--border-hairline)] w-full max-w-[210mm] min-h-[297mm] mx-auto font-sans"
        style={sheetCssVars}
      >
        {/* ATS Document Header */}
        <header
          className="border-b border-[#1f2937] space-y-1.5"
          style={{ paddingBottom: `${style.headerPaddingBottom}px` }}
        >
          <h1 className="text-[calc(var(--cv-font-size)*2.2)] font-bold tracking-[-0.02em] leading-[1.1] text-[#111111]">
            {basics.fullName.trim() || 'Your Full Name'}
          </h1>
          {basics.headline.trim() ? (
            <p className="text-[calc(var(--cv-font-size)*1.15)] font-medium text-[#333333] leading-snug">
              {basics.headline.trim()}
            </p>
          ) : null}

          {contactItems.length > 0 ? (
            <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[calc(var(--cv-font-size)*0.95)] text-[#333333]">
              {contactItems.map((item, idx) => (
                <span key={item.key} className="inline-flex items-center gap-2">
                  {idx > 0 ? (
                    <span aria-hidden="true" className="text-[#999999]">
                      |
                    </span>
                  ) : null}
                  {item.href ? (
                    <a
                      href={item.href}
                      target={
                        item.href.startsWith('http') ? '_blank' : undefined
                      }
                      rel={
                        item.href.startsWith('http') ? 'noreferrer' : undefined
                      }
                      className="hover:underline text-[#111111]"
                    >
                      {item.text}
                    </a>
                  ) : (
                    <span>{item.text}</span>
                  )}
                </span>
              ))}
            </div>
          ) : null}
        </header>

        {/* Ordered ATS Sections */}
        <div
          className="flex flex-col gap-[var(--cv-section-gap)]"
          style={{ paddingTop: `${Math.max(10, Math.round(style.sectionGap * 0.9))}px` }}
        >
          {content.sectionOrder.map((key) => renderSection(key))}
        </div>
      </article>
    </>
  );
}

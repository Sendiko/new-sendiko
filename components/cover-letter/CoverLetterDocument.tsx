import type { CoverLetterContent } from '@/lib/cover-letter';
import { formatDisplayUrl, normalizeExternalHref } from '@/lib/cv';

interface CoverLetterDocumentProps {
  content: CoverLetterContent;
  previewEmptyHint?: boolean;
}

export default function CoverLetterDocument({
  content,
  previewEmptyHint = false,
}: CoverLetterDocumentProps) {
  const { sender, recipient, meta, letter, options } = content;

  const contactItems: { key: string; text: string; href?: string }[] = [];
  if (sender.location.trim()) {
    contactItems.push({ key: 'location', text: sender.location.trim() });
  }
  if (sender.email.trim()) {
    contactItems.push({
      key: 'email',
      text: sender.email.trim(),
      href: `mailto:${sender.email.trim()}`,
    });
  }
  if (sender.phone.trim()) {
    contactItems.push({
      key: 'phone',
      text: sender.phone.trim(),
      href: `tel:${sender.phone.replace(/\s+/g, '')}`,
    });
  }
  if (sender.website.trim()) {
    contactItems.push({
      key: 'website',
      text: formatDisplayUrl(sender.website),
      href: normalizeExternalHref(sender.website),
    });
  }
  if (sender.linkedin.trim()) {
    contactItems.push({
      key: 'linkedin',
      text: formatDisplayUrl(sender.linkedin),
      href: normalizeExternalHref(sender.linkedin),
    });
  }
  if (sender.github.trim()) {
    contactItems.push({
      key: 'github',
      text: formatDisplayUrl(sender.github),
      href: normalizeExternalHref(sender.github),
    });
  }

  const recipientLines = [
    recipient.hiringManager.trim(),
    recipient.recipientTitle.trim(),
    recipient.company.trim(),
    recipient.companyLocation.trim(),
  ].filter(Boolean);

  const paragraphs = letter.bodyParagraphs.filter((p) => p.text.trim());
  const highlights = letter.highlights.map((h) => h.trim()).filter(Boolean);

  const subjectText =
    letter.subjectLine.trim() ||
    (meta.targetRole.trim() ? `Application for ${meta.targetRole.trim()}` : '');

  const signatureName =
    letter.signatureName.trim() || sender.fullName.trim();

  const hasAnyContent =
    Boolean(sender.fullName.trim()) ||
    Boolean(recipientLines.length) ||
    Boolean(letter.opening.trim()) ||
    paragraphs.length > 0 ||
    highlights.length > 0 ||
    Boolean(letter.closing.trim());

  if (!hasAnyContent && previewEmptyHint) {
    return (
      <article className="cv-sheet bg-white text-[#111111] border border-[var(--border-hairline)] w-full max-w-[210mm] min-h-[297mm] mx-auto px-8 sm:px-12 py-12 flex items-center justify-center">
        <div className="text-center space-y-2 max-w-[42ch]">
          <p className="font-display font-bold text-lg text-[#111111]">
            Start writing your cover letter
          </p>
          <p className="text-sm text-[#555555]">
            Add your recipient details, opening hook, and body paragraphs on the
            left. The live A4 preview updates as you type and matches your CV
            stationery.
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="cv-sheet bg-white text-[#111111] border border-[var(--border-hairline)] w-full max-w-[210mm] min-h-[297mm] mx-auto px-7 sm:px-14 py-9 sm:py-12 font-sans">
      {/* Matching ATS Stationery Header */}
      {options.showHeader ? (
        <header className="pb-4 border-b border-[#1f2937] space-y-1.5">
          <h1 className="text-[22pt] font-bold tracking-[-0.02em] leading-[1.1] text-[#111111]">
            {sender.fullName.trim() || 'Your Full Name'}
          </h1>
          {sender.headline.trim() ? (
            <p className="text-[11.5pt] font-medium text-[#333333] leading-snug">
              {sender.headline.trim()}
            </p>
          ) : null}

          {contactItems.length > 0 ? (
            <div className="pt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9.5pt] text-[#333333]">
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
      ) : null}

      <div className={`${options.showHeader ? 'pt-8' : ''} space-y-6`}>
        {/* Date & Recipient Address Block */}
        {(meta.date.trim() || recipientLines.length > 0) ? (
          <div className="space-y-4 text-[10.25pt] leading-[1.5] text-[#222222]">
            {meta.date.trim() ? (
              <p className="text-[#444444] tabular-nums">{meta.date.trim()}</p>
            ) : null}

            {recipientLines.length > 0 ? (
              <div className="space-y-0.5">
                {recipient.hiringManager.trim() ? (
                  <p className="font-semibold text-[#111111]">
                    {recipient.hiringManager.trim()}
                  </p>
                ) : null}
                {recipient.recipientTitle.trim() ? (
                  <p className="text-[#333333]">
                    {recipient.recipientTitle.trim()}
                  </p>
                ) : null}
                {recipient.company.trim() ? (
                  <p className="font-semibold text-[#111111]">
                    {recipient.company.trim()}
                  </p>
                ) : null}
                {recipient.companyLocation.trim() ? (
                  <p className="text-[#444444]">
                    {recipient.companyLocation.trim()}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Optional Subject / Reference Line */}
        {options.showSubjectLine && (subjectText || meta.referenceCode.trim()) ? (
          <div className="pb-2 border-b border-[#e5e7eb] flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            {subjectText ? (
              <p className="text-[10.5pt] font-bold text-[#111111]">
                RE: {subjectText}
              </p>
            ) : null}
            {meta.referenceCode.trim() ? (
              <p className="text-[9.5pt] text-[#555555] tabular-nums">
                Ref: {meta.referenceCode.trim()}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* Letter Body */}
        <div className="space-y-4 text-[10.5pt] leading-[1.6] text-[#222222]">
          {letter.salutation.trim() ? (
            <p className="font-medium text-[#111111]">
              {letter.salutation.trim()}
            </p>
          ) : null}

          {letter.opening.trim() ? (
            <p className="whitespace-pre-line">{letter.opening.trim()}</p>
          ) : null}

          {paragraphs.map((para) => (
            <p key={para.id} className="whitespace-pre-line">
              {para.text.trim()}
            </p>
          ))}

          {options.showHighlights && highlights.length > 0 ? (
            <div className="py-1 space-y-2">
              <p className="text-[9.5pt] font-bold uppercase tracking-[0.06em] text-[#111111]">
                Key Highlights
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-[10.25pt] leading-[1.52] text-[#222222]">
                {highlights.map((item, idx) => (
                  <li key={`highlight-${idx}`} className="cv-entry">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {letter.closing.trim() ? (
            <p className="whitespace-pre-line">{letter.closing.trim()}</p>
          ) : null}
        </div>

        {/* Sign-off & Signature */}
        {(letter.signOff.trim() || signatureName) ? (
          <div className="pt-4 space-y-6 cv-entry text-[10.5pt] leading-[1.5] text-[#111111]">
            {letter.signOff.trim() ? <p>{letter.signOff.trim()}</p> : null}
            {signatureName ? (
              <p className="font-bold text-[11pt] text-[#111111]">
                {signatureName}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}

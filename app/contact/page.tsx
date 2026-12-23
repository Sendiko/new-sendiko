import type { Metadata } from 'next';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';
import ContactForm from '@/components/ContactForm';
import Reveal from '@/components/Reveal';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Rizky Sendiko about senior Android roles, Kotlin engineering, mobile architecture consulting, or app collaborations.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact | Rizky Sendiko',
    description:
      'Reach out about senior Android roles, Kotlin engineering, mobile architecture consulting, or app collaborations.',
    url: '/contact',
  },
};

export default async function ContactPage() {
  const profile = await safeQuery(() => prisma.profile.findFirst(), null);
  const displayName = profile?.name || 'Rizky Sendiko';
  const email = profile?.email || 'contact@sendiko.dev';

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20 space-y-12">
      {/* Content-first Header */}
      <div className="pb-8 border-b border-[var(--border-hairline)]">
        <div className="space-y-3 max-w-[62ch] hero-reveal">
          <h1 className="font-display font-bold tracking-[-0.04em] leading-[1.02] text-[clamp(2.25rem,4.6vw,3.75rem)] text-[var(--ink-primary)]">
            Start a conversation
          </h1>
          <p className="type-body text-[var(--ink-muted)]">
            Reach out about Kotlin Android roles, mobile architecture consulting, or app
            collaborations.
          </p>
        </div>
      </div>

      {/* Architectural 2-column Contact Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <Reveal className="lg:col-span-5">
          <div className="bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#E8B50D] p-6 sm:p-9 space-y-7">
            <div className="space-y-1.5">
              <h2 className="type-heading text-[var(--ink-primary)]">{displayName}</h2>
              <p className="type-body text-[#4D2DB7] font-medium">
                The Kotlin Specialist
              </p>
            </div>

            <dl className="divide-y divide-[var(--border-hairline)] type-body">
              <div className="py-4 space-y-1">
                <dt className="type-sm text-[var(--ink-muted)]">Email</dt>
                <dd>
                  <a
                    href={`mailto:${email}`}
                    className="font-semibold text-[var(--ink-primary)] hover:text-[#4D2DB7] transition-colors duration-200"
                  >
                    {email}
                  </a>
                </dd>
              </div>

              <div className="py-4 space-y-1">
                <dt className="type-sm text-[var(--ink-muted)]">Location</dt>
                <dd className="text-[var(--ink-primary)]">
                  {profile?.location || 'Bandung, Indonesia (UTC+7)'}
                </dd>
              </div>

              <div className="py-4 space-y-1">
                <dt className="type-sm text-[var(--ink-muted)]">Response time</dt>
                <dd className="text-[var(--ink-primary)]">Within one business day</dd>
              </div>
            </dl>

            {(profile?.githubUrl || profile?.linkedinUrl || profile?.twitterUrl) && (
              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
                <h3 className="type-sm font-medium text-[var(--ink-muted)]">Profiles</h3>
                <div className="flex flex-wrap gap-6 type-body font-medium">
                  {profile?.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--ink-primary)] hover:text-[#4D2DB7] underline underline-offset-4 transition-colors duration-200"
                    >
                      GitHub
                    </a>
                  )}
                  {profile?.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--ink-primary)] hover:text-[#4D2DB7] underline underline-offset-4 transition-colors duration-200"
                    >
                      LinkedIn
                    </a>
                  )}
                  {profile?.twitterUrl && (
                    <a
                      href={profile.twitterUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--ink-primary)] hover:text-[#4D2DB7] underline underline-offset-4 transition-colors duration-200"
                    >
                      X / Twitter
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </Reveal>

        <Reveal delay={120} className="lg:col-span-7">
          <ContactForm />
        </Reveal>
      </div>
    </div>
  );
}

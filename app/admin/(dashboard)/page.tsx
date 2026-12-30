import Link from 'next/link';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';

export const revalidate = 0;

export default async function AdminDashboardOverview() {
  const [
    projectsCount,
    skillsCount,
    experiencesCount,
    educationCount,
    cvsCount,
    coverLettersCount,
    messagesCount,
    unreadMessagesCount,
    recentMessages,
  ] = await Promise.all([
    safeQuery(() => prisma.project.count(), 0),
    safeQuery(() => prisma.skill.count(), 0),
    safeQuery(() => prisma.workExperience.count(), 0),
    safeQuery(() => prisma.education.count(), 0),
    safeQuery(() => prisma.cv.count(), 0),
    safeQuery(() => prisma.coverLetter.count(), 0),
    safeQuery(() => prisma.contactMessage.count(), 0),
    safeQuery(
      () => prisma.contactMessage.count({ where: { status: 'UNREAD' } }),
      0
    ),
    safeQuery(
      () =>
        prisma.contactMessage.findMany({
          take: 3,
          orderBy: { createdAt: 'desc' },
        }),
      []
    ),
  ]);

  const summaryItems = [
    {
      label: 'Projects',
      count: projectsCount,
      href: '/admin/projects',
      note: 'Manage case studies',
      highlight: true,
    },
    {
      label: 'Skills',
      count: skillsCount,
      href: '/admin/skills',
      note: 'Stack and experience',
      highlight: false,
    },
    {
      label: 'Experience',
      count: experiencesCount,
      href: '/admin/experiences',
      note: 'Career ledger',
      highlight: false,
    },
    {
      label: 'Messages',
      count: messagesCount,
      href: '/admin/messages',
      note: `${unreadMessagesCount} unread`,
      highlight: unreadMessagesCount > 0,
    },
  ];

  const shortcuts = [
    { label: `CV Maker (${cvsCount})`, href: '/admin/cvs', detail: 'Author & export tailored ATS CVs' },
    { label: `Cover Letters (${coverLettersCount})`, href: '/admin/cover-letters', detail: 'Pair tailored cover letters with CVs' },
    { label: 'New project', href: '/admin/projects', detail: 'Add a Dribbble showcase' },
    { label: 'Edit profile', href: '/admin/profile', detail: 'Portrait, bio, and links' },
    { label: 'Manage skills', href: '/admin/skills', detail: 'Kotlin and mobile stack' },
    {
      label: `Education (${educationCount})`,
      href: '/admin/education',
      detail: 'Academic records',
    },
  ];

  return (
    <div className="max-w-6xl space-y-10 hero-reveal">
      <div className="pb-6 border-b border-[var(--border-hairline)] space-y-1.5">
        <h1 className="type-heading text-[var(--ink-primary)]">Portfolio overview</h1>
        <p className="type-body text-[var(--ink-muted)] max-w-[60ch]">
          Manage projects, portrait media, technical skills, career history, and incoming
          inquiries.
        </p>
      </div>

      {/* Sharp hairline KPI matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)]">
        {summaryItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`group bg-white p-6 sm:p-7 border-t-[3px] transition-colors duration-200 hover:bg-[#F3F0FC]/60 space-y-2 ${
              item.highlight ? 'border-t-[#E8B50D]' : 'border-t-[#4D2DB7]'
            }`}
          >
            <p className="type-sm font-medium text-[var(--ink-muted)]">{item.label}</p>
            <p className="font-display font-bold text-[2.25rem] leading-none tracking-[-0.03em] text-[var(--ink-primary)] tabular-nums">
              {item.count}
            </p>
            <p className="type-sm text-[#4D2DB7] font-medium pt-1 group-hover:text-[#24125E] transition-colors duration-200">
              {item.note} →
            </p>
          </Link>
        ))}
      </div>

      {/* Quick Actions & Recent Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-5 bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#4D2DB7]">
          <div className="px-6 py-4 border-b border-[var(--border-hairline)]">
            <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
              Quick actions
            </h2>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {shortcuts.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-[var(--bg-canvas)] transition-colors duration-200 group"
              >
                <div className="space-y-0.5">
                  <p className="type-body font-semibold text-[var(--ink-primary)] group-hover:text-[#4D2DB7] transition-colors duration-200">
                    {item.label}
                  </p>
                  <p className="type-sm text-[var(--ink-muted)]">{item.detail}</p>
                </div>
                <span
                  aria-hidden="true"
                  className="type-sm font-semibold text-[#4D2DB7] shrink-0"
                >
                  →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-[var(--border-hairline)] border-t-[3px] border-t-[#E8B50D]">
          <div className="px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
            <h2 className="font-display font-bold type-body text-[var(--ink-primary)]">
              Recent messages
            </h2>
            <Link
              href="/admin/messages"
              className="type-sm font-semibold text-[#4D2DB7] hover:text-[#24125E] transition-colors duration-200"
            >
              View inbox →
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <div className="p-6">
              <p className="type-body text-[var(--ink-muted)]">No messages received yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {recentMessages.map((msg) => (
                <div key={msg.id} className="p-6 space-y-1.5">
                  <div className="flex flex-wrap justify-between items-baseline gap-2 type-sm">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {msg.senderName}{' '}
                      <span className="font-normal text-[var(--ink-muted)]">
                        ({msg.senderEmail})
                      </span>
                    </span>
                    <span className="text-[var(--ink-muted)] tabular-nums">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="type-body font-medium text-[#4D2DB7]">{msg.subject}</p>
                  <p className="type-sm text-[var(--ink-muted)] line-clamp-1">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

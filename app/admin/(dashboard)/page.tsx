import Link from 'next/link';
import prisma from '@/lib/prisma';

export const revalidate = 0;

export default async function AdminDashboardOverview() {
  const projectsCount = await prisma.project.count();
  const skillsCount = await prisma.skill.count();
  const experiencesCount = await prisma.workExperience.count();
  const educationCount = await prisma.education.count();
  const messagesCount = await prisma.contactMessage.count();
  const unreadMessagesCount = await prisma.contactMessage.count({
    where: { status: 'UNREAD' },
  });

  const recentMessages = await prisma.contactMessage.findMany({
    take: 3,
    orderBy: { createdAt: 'desc' },
  });

  const summaryItems = [
    { label: 'Projects', count: projectsCount, href: '/admin/projects', note: 'Edit case studies' },
    { label: 'Skills', count: skillsCount, href: '/admin/skills', note: 'Edit stack & years' },
    { label: 'Experience', count: experiencesCount, href: '/admin/experiences', note: 'Edit work history' },
    {
      label: 'Messages',
      count: messagesCount,
      href: '/admin/messages',
      note: `${unreadMessagesCount} unread`,
    },
  ];

  return (
    <div className="max-w-6xl space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-white">Portfolio CMS</h2>
        <p className="text-sm text-slate-400">
          Update your profile, projects, skills, work history, and contact messages.
        </p>
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="bg-[#111318] p-6 rounded-lg border border-white/10 hover:border-white/25 transition-colors space-y-2"
          >
            <p className="text-sm text-slate-400">{item.label}</p>
            <p className="text-3xl font-bold font-mono text-white">{item.count}</p>
            <p className="text-xs font-mono text-slate-400">{item.note}</p>
          </Link>
        ))}
      </div>

      {/* Shortcuts & Recent Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-[#111318] p-6 rounded-lg border border-white/10 space-y-4">
          <h3 className="font-semibold text-white text-base border-b border-white/10 pb-3">
            Quick actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <Link
              href="/admin/projects"
              className="p-3 rounded-md bg-[#0a0b0d] border border-white/10 hover:border-white/25 text-slate-200 hover:text-white transition-colors"
            >
              + New project
            </Link>
            <Link
              href="/admin/profile"
              className="p-3 rounded-md bg-[#0a0b0d] border border-white/10 hover:border-white/25 text-slate-200 hover:text-white transition-colors"
            >
              Edit profile
            </Link>
            <Link
              href="/admin/skills"
              className="p-3 rounded-md bg-[#0a0b0d] border border-white/10 hover:border-white/25 text-slate-200 hover:text-white transition-colors"
            >
              + Add skill
            </Link>
            <Link
              href="/admin/education"
              className="p-3 rounded-md bg-[#0a0b0d] border border-white/10 hover:border-white/25 text-slate-200 hover:text-white transition-colors"
            >
              Education ({educationCount})
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#111318] p-6 rounded-lg border border-white/10 space-y-4">
          <div className="flex justify-between items-center border-b border-white/10 pb-3">
            <h3 className="font-semibold text-white text-base">Recent messages</h3>
            <Link
              href="/admin/messages"
              className="text-xs font-mono text-sky-400 hover:text-sky-300 transition-colors"
            >
              View all →
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">No messages yet.</p>
          ) : (
            <div className="space-y-3">
              {recentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-4 rounded-md bg-[#0a0b0d] border border-white/10 text-sm space-y-1"
                >
                  <div className="flex justify-between items-center gap-2 text-xs font-mono">
                    <span className="font-medium text-white">
                      {msg.senderName} ({msg.senderEmail})
                    </span>
                    <span className="text-slate-500">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="font-medium text-slate-200">{msg.subject}</p>
                  <p className="text-slate-400 text-xs line-clamp-1">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

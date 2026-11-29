import Link from 'next/link';
import prisma from '@/lib/prisma';

export default async function Footer() {
  const profile = await prisma.profile.findFirst();

  return (
    <footer className="bg-[#0a0b0d] text-white pt-16 pb-12 border-t border-white/10 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-12 border-b border-white/10">
          <div className="md:col-span-2 space-y-4">
            <div className="font-semibold text-base tracking-tight text-white">
              {profile?.name || 'Rizky Sendiko'}
            </div>
            <p className="text-slate-400 text-sm max-w-md leading-relaxed">
              {profile?.bio ||
                'Mobile software engineer building iOS, Android, and Flutter apps with SwiftUI, Jetpack Compose, and clean architecture.'}
            </p>
            <p className="text-sm font-mono text-slate-300">
              {profile?.availableForHire !== false
                ? 'Status: Available for mobile engineering roles'
                : 'Status: Not currently looking for new roles'}
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-medium text-white">Pages</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-slate-400 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/projects" className="text-slate-400 hover:text-white transition-colors">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/skills" className="text-slate-400 hover:text-white transition-colors">
                  Skills & Experience
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 hover:text-white transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-medium text-white">Links</h4>
            <div className="flex flex-col space-y-2 text-sm text-slate-400">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  GitHub
                </a>
              )}
              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  LinkedIn
                </a>
              )}
              {profile?.twitterUrl && (
                <a
                  href={profile.twitterUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  X / Twitter
                </a>
              )}
              <a
                href={`mailto:${profile?.email || 'contact@sendiko.dev'}`}
                className="text-sky-400 hover:text-sky-300 transition-colors font-mono text-xs pt-1"
              >
                {profile?.email || 'contact@sendiko.dev'}
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} {profile?.name || 'Rizky Sendiko'}</p>
          <p className="font-mono">Built with Next.js & Prisma</p>
        </div>
      </div>
    </footer>
  );
}

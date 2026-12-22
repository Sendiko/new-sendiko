import Link from 'next/link';
import prisma from '@/lib/prisma';
import { safeQuery } from '@/lib/safe-prisma';

export default async function Footer() {
  const profile = await safeQuery(() => prisma.profile.findFirst(), null);
  const displayName = profile?.name || 'Rizky Sendiko';
  const email = profile?.email || 'contact@sendiko.dev';

  return (
    <footer className="bg-[#130B2E] text-white mt-auto">
      {/* Sharp chromatic top structural rule */}
      <div className="grid grid-cols-12 h-1" aria-hidden="true">
        <div className="col-span-9 bg-[#4D2DB7]" />
        <div className="col-span-3 bg-[#E8B50D]" />
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-white/15">
          <div className="md:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="w-3 h-3 bg-[#E8B50D] block" />
              <span className="font-display font-bold tracking-[-0.03em] text-[1.25rem] text-white">
                {displayName}
              </span>
            </div>

            <p className="type-body text-white/75 max-w-[50ch]">
              {profile?.bio ||
                'The Kotlin Specialist crafting native Android, Jetpack Compose, and multiplatform mobile software engineered for clarity and speed.'}
            </p>

            <p className="type-sm text-[#E8B50D] font-medium pt-1">
              {profile?.availableForHire !== false
                ? 'Available for mobile engineering roles and architecture consulting.'
                : 'Currently focused on active engagements.'}
            </p>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="font-display font-semibold type-body text-white">Navigation</h3>
            <ul className="space-y-2.5 type-sm text-white/75">
              <li>
                <Link href="/" className="hover:text-[#E8B50D] transition-colors duration-200">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="hover:text-[#E8B50D] transition-colors duration-200"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  href="/skills"
                  className="hover:text-[#E8B50D] transition-colors duration-200"
                >
                  Skills & experience
                </Link>
              </li>
              <li>
                <Link
                  href="/cv"
                  className="hover:text-[#E8B50D] transition-colors duration-200"
                >
                  CV
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-[#E8B50D] transition-colors duration-200"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-4">
            <h3 className="font-display font-semibold type-body text-white">Connect</h3>
            <div className="flex flex-col space-y-2.5 type-sm text-white/75">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#E8B50D] transition-colors duration-200"
                >
                  GitHub
                </a>
              )}
              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#E8B50D] transition-colors duration-200"
                >
                  LinkedIn
                </a>
              )}
              {profile?.twitterUrl && (
                <a
                  href={profile.twitterUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#E8B50D] transition-colors duration-200"
                >
                  X / Twitter
                </a>
              )}
              <a
                href={`mailto:${email}`}
                className="text-white hover:text-[#E8B50D] transition-colors duration-200 font-medium pt-1"
              >
                {email}
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 type-sm text-white/60">
          <p className="tabular-nums">
            © {new Date().getFullYear()} {displayName}. The Kotlin Specialist.
          </p>
          <p>{profile?.location || 'Bandung, Indonesia'}</p>
        </div>
      </div>
    </footer>
  );
}

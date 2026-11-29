import prisma from '@/lib/prisma';
import ContactForm from '@/components/ContactForm';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const profile = await prisma.profile.findFirst();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="space-y-3 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Contact
        </h1>
        <p className="text-slate-400 text-base leading-relaxed">
          Send a note about mobile engineering roles, consulting, or architecture reviews.
        </p>
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Direct Details */}
        <div className="lg:col-span-5">
          <div className="bg-[#111318] p-6 sm:p-8 rounded-lg border border-white/10 space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-white">
                {profile?.name || 'Rizky Sendiko'}
              </h2>
              <p className="text-sm text-slate-400">
                Mobile Software Engineer (iOS, Android, Flutter)
              </p>
            </div>

            <dl className="divide-y divide-white/10 text-sm">
              <div className="py-3 space-y-1">
                <dt className="text-xs font-mono text-slate-400">Email</dt>
                <dd>
                  <a
                    href={`mailto:${profile?.email || 'contact@sendiko.dev'}`}
                    className="text-white hover:text-sky-400 transition-colors font-medium"
                  >
                    {profile?.email || 'contact@sendiko.dev'}
                  </a>
                </dd>
              </div>

              <div className="py-3 space-y-1">
                <dt className="text-xs font-mono text-slate-400">Location</dt>
                <dd className="text-white">
                  {profile?.location || 'Bandung, Indonesia (UTC+7)'}
                </dd>
              </div>

              <div className="py-3 space-y-1">
                <dt className="text-xs font-mono text-slate-400">Response time</dt>
                <dd className="text-white">Within 24 hours</dd>
              </div>
            </dl>

            {(profile?.githubUrl || profile?.linkedinUrl || profile?.twitterUrl) && (
              <div className="pt-4 border-t border-white/10 space-y-3">
                <h3 className="text-xs font-mono text-slate-400">Profiles</h3>
                <div className="flex flex-wrap gap-2 text-sm">
                  {profile?.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-md bg-[#0a0b0d] text-slate-300 hover:text-white border border-white/10 hover:border-white/25 transition-colors"
                    >
                      GitHub
                    </a>
                  )}
                  {profile?.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-md bg-[#0a0b0d] text-slate-300 hover:text-white border border-white/10 hover:border-white/25 transition-colors"
                    >
                      LinkedIn
                    </a>
                  )}
                  {profile?.twitterUrl && (
                    <a
                      href={profile.twitterUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-md bg-[#0a0b0d] text-slate-300 hover:text-white border border-white/10 hover:border-white/25 transition-colors"
                    >
                      X / Twitter
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Contact Form */}
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

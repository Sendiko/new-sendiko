const FALLBACK_SITE_URL = 'https://sendiko.dev';

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.SITE_URL ||
    FALLBACK_SITE_URL;
  return raw.replace(/\/+$/, '');
}

export function getSiteUrlObject(): URL {
  try {
    return new URL(getSiteUrl());
  } catch {
    return new URL(FALLBACK_SITE_URL);
  }
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${getSiteUrl()}${normalizedPath}`;
}

export const SITE_NAME = 'Rizky Sendiko';
export const SITE_TITLE = 'Rizky Sendiko | The Kotlin Specialist';
export const SITE_DESCRIPTION =
  'Mobile engineering portfolio and shipped app case studies by Rizky Sendiko, The Kotlin Specialist. Native Android, Jetpack Compose, and cross-platform software.';

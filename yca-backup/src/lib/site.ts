export const SITE = {
  name: 'One Nation Pakistan',
  tagline: 'Be a Nation, Not Separation',
  description:
    'A registered non-profit organization fostering national unity, social cohesion, and direct welfare support across Pakistan.',
  url: 'https://1nationpakistan.org',
  email: 'info@onenationpakistan.org',
  phone: '+92 343 5707812',
  whatsapp: 'https://wa.me/923435707812',
} as const;

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/mission', label: 'Mission' },
  { href: '/projects', label: 'Projects' },
  { href: '/journal', label: 'Journal' },
  { href: '/get-involved', label: 'Get Involved' },
  { href: '/contact', label: 'Contact' },
] as const;

/** Read the value of a PageContent record from a grouped map. */
export function pc(
  grouped: Record<string, Record<string, Record<string, string>>>,
  page: string,
  section: string,
  field: string,
  fallback = ''
): string {
  return grouped?.[page]?.[section]?.[field] ?? fallback;
}

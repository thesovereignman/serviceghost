/** Public profiles — live so the site does not look abandoned. */
export const SOCIAL_PROFILES = [
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/serviceghostai/',
  },
  {
    id: 'x',
    label: 'X',
    href: 'https://x.com/serviceghostai',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    href: 'https://www.facebook.com/serviceghostai',
  },
] as const

export const SOCIAL_URLS = SOCIAL_PROFILES.map((p) => p.href)

export const TWITTER_HANDLE = '@serviceghostai'

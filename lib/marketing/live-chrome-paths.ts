/**
 * Routes that stay public after the acquisition catch-all 301.
 * These pages should not render internal links to legacy URLs that redirect to /.
 */
export function usesLiveSiteChrome(pathname: string): boolean {
  return (
    pathname === '/assessment' ||
    pathname.startsWith('/assessment/') ||
    pathname === '/book' ||
    pathname.startsWith('/book/')
  )
}

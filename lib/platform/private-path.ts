/** Kept dependency-free for client analytics and proxy routing. */
export function isPrivatePlatformPath(pathname: string) {
  return pathname === '/portal' || pathname.startsWith('/portal/') ||
    pathname === '/api/platform-auth' || pathname.startsWith('/api/platform-auth/')
}

import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Next.js 16 renamed middleware to proxy. This one only negotiates the locale prefix.
export default createMiddleware(routing);

export const config = {
  // Skip API/upload rewrites, Next internals and files with an extension.
  matcher: '/((?!api|uploads|_next|_vercel|.*\\..*).*)',
};

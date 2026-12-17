/** API base for server components (the browser always calls same-origin /api/*). */
export const SERVER_API_URL = (process.env.API_URL ?? 'http://localhost:4000').replace(/\/+$/, '');

/** Socket.io connects straight to the API with the access token. */
export const SOCKET_URL = (process.env.NEXT_PUBLIC_SOCKET_URL ?? 'http://localhost:4000').replace(
  /\/+$/,
  '',
);

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(
  /\/+$/,
  '',
);

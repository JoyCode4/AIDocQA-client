// Base URL for API requests.
// - In dev: defaults to "/api" so the Vite proxy in vite.config.ts kicks in.
// - In prod: set VITE_API_BASE_URL in your hosting env (Vercel → Project
//   Settings → Environment Variables) to the full server URL,
//   e.g. "https://ai-doc-server.vercel.app".
const RAW_BASE = (import.meta.env.VITE_API_BASE_URL ?? '/api').toString();
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${p}`;
}

/**
 * EVHAM Native-Aware API & WebSocket Base Resolver
 *
 * - Web (Vercel / localhost:5000): uses relative `/api/...`
 * - Electron Desktop: loads directly from embedded local Express server (`http://127.0.0.1:PORT`),
 *   so relative `/api/...` and `/ws` work natively.
 * - Capacitor Android/iOS: runs inside `https://localhost` or `capacitor://localhost` WebView,
 *   so requests must target the configured remote backend (defaults to live Vercel deployment,
 *   overridable via localStorage `evham_api_base`).
 */

export const DEFAULT_REMOTE_API_BASE = 'https://evham-cyber-terminal.vercel.app';

export function isCapacitorNative() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.Capacitor?.isNativePlatform?.() ||
    window.location.protocol === 'capacitor:' ||
    window.location.protocol === 'ionic:'
  );
}

export function isElectronDesktop() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.evhamDesktop?.isElectron || navigator.userAgent.includes('Electron'));
}

export function getApiBaseUrl() {
  if (typeof window === 'undefined') return '';
  const custom = localStorage.getItem('evham_api_base');
  if (custom && /^https?:\/\//i.test(custom.trim())) {
    return custom.trim().replace(/\/+$/, '');
  }
  if (isCapacitorNative()) {
    return DEFAULT_REMOTE_API_BASE;
  }
  return '';
}

export function apiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  return base ? `${base}${cleanPath}` : cleanPath;
}

export function getWebSocketUrl() {
  if (typeof window === 'undefined') return null;
  // Capacitor targets Vercel serverless (no WebSocket), so skip WS attempts on native mobile
  if (isCapacitorNative() && !localStorage.getItem('evham_api_base')) {
    return null;
  }
  const base = getApiBaseUrl();
  if (base) {
    return base.replace(/^http/i, 'ws') + '/ws';
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

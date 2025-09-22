let accessToken: string | null = null;
let isRefreshing = false;
let refreshWaiters: Array<() => void> = [];

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export async function refreshTokenOnce(): Promise<void> {
  if (isRefreshing) {
    await new Promise<void>((resolve) => refreshWaiters.push(resolve));
    return;
  }
  isRefreshing = true;
  try {
    const res = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
    if (!res.ok) throw new Error('refresh failed');
    const data = await res.json();
    if (data?.accessToken) setAccessToken(data.accessToken);
  } finally {
    isRefreshing = false;
    refreshWaiters.forEach((fn) => fn());
    refreshWaiters = [];
  }
}

export async function ensureAccessToken(): Promise<boolean> {
  if (getAccessToken()) return true;
  try {
    await refreshTokenOnce();
    return !!getAccessToken();
  } catch {
    return false;
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string>),
  };
  const token = getAccessToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const doFetch = () => fetch(`/api${path}`, { ...options, headers, credentials: 'include' });

  let res = await doFetch();
  
  // Handle 401 only if we're not already on login endpoint
  if (res.status === 401 && !path.includes('/auth/login')) {
    try {
      await refreshTokenOnce();
      // retry with potentially new token
      const retryHeaders = { ...headers };
      const newToken = getAccessToken();
      if (newToken) retryHeaders['Authorization'] = `Bearer ${newToken}`;
      res = await fetch(`/api${path}`, { ...options, headers: retryHeaders, credentials: 'include' });
    } catch {
      // Clear token on refresh failure
      setAccessToken(null);
    }
  }

  if (!res.ok) {
    const text = await res.text();
    let errorMessage = text || `HTTP ${res.status}`;
    
    // Try to parse JSON error response
    try {
      const errorData = JSON.parse(text);
      if (errorData.message) {
        errorMessage = errorData.message;
      } else if (errorData.error) {
        errorMessage = errorData.error;
      }
    } catch {
      // Keep original text if not JSON
    }
    
    // Handle specific error cases
    if (path.includes('/auth/login') && res.status === 401) {
      if (errorMessage === 'Invalid credentials') {
        errorMessage = 'Invalid email or password';
      }
    }
    
    // Create a proper Error object with status
    const error = new Error(errorMessage);
    (error as any).status = res.status;
    throw error;
  }
  
  if (res.status === 204) return null as unknown as T;
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    return res.json();
  }
  const text = await res.text();
  return text as unknown as T;
}

export async function logout() {
  try { await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }); } catch {}
  setAccessToken(null);
}

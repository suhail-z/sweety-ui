export const homeForRole = role => role === 'DOCTOR' ? '/patients' : '/readings';

export async function authRequest(action, { method = 'GET', body } = {}) {
  try {
    return await fetch(`/api/auth/${action}`, {
      method,
      cache: 'no-store',
      ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error('Could not connect. Please try again.');
  }
}

export async function authError(response, fallback = 'Something went wrong. Please try again.') {
  const body = await response.json().catch(() => null);
  return Object.assign(new Error(body?.error?.message || body?.message || fallback), {
    field: body?.error?.field ?? body?.field,
    code: body?.error?.code ?? body?.code,
  });
}

/**
 * @param {string} path
 * @param {RequestInit} options
 */
export async function authenticatedRequest(path, options = {}, onUnauthorized = () => window.location.replace('/login')) {
  const { signal } = options;
  const send = () => fetch(path, { cache: 'no-store', ...options });
  let response = await send();
  if (response.status === 401) {
    signal?.throwIfAborted();
    const user = await workspaceUser();
    signal?.throwIfAborted();
    if (user) response = await send();
    if (response.status === 401 && !signal?.aborted) onUnauthorized();
  }
  if (response.status === 403 && !signal?.aborted) window.dispatchEvent(new Event('sweety:forbidden'));
  return response;
}

let pendingRefresh;

function refresh() {
  pendingRefresh ??= authRequest('refresh', { method: 'POST' })
    .then(async response => {
      if (!response.ok && response.status !== 401 && response.status !== 409) {
        throw await authError(response);
      }
      return response.status;
    })
    .finally(() => { pendingRefresh = undefined; });
  return pendingRefresh;
}

async function currentUser() {
  const response = await authRequest('me');
  if (response.status === 401) return null;
  if (!response.ok) throw await authError(response);
  return (await response.json()).user;
}

export async function workspaceUser() {
  const user = await currentUser();
  if (user) return user;

  let status = await refresh();
  if (status === 409) {
    const updatedUser = await currentUser();
    if (updatedUser) return updatedUser;
    await new Promise(resolve => setTimeout(resolve, 500));
    status = await refresh();
  }
  if (status === 401) return null;
  if (status === 200) return currentUser();
  if (status === 409) {
    const updatedUser = await currentUser();
    if (updatedUser) return updatedUser;
  }
  throw new Error('Could not renew your session. Please try again.');
}

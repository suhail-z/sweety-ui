export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function proxy(request) {
  const headers = new Headers();
  for (const name of ['content-type', 'cookie', 'origin', 'accept', 'x-client-time-zone']) {
    const value = request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }

  try {
    const upstream = new URL(process.env.API_BACKEND_URL ?? 'http://127.0.0.1:4000');
    if (!['http:', 'https:'].includes(upstream.protocol) || upstream.href !== upstream.origin + '/') {
      throw new Error('API_BACKEND_URL must be an HTTP or HTTPS origin.');
    }
    const incoming = new URL(request.url);
    upstream.pathname = incoming.pathname;
    upstream.search = incoming.search;
    const response = await fetch(upstream, {
      method: request.method,
      headers,
      ...(request.body && { body: request.body, duplex: 'half' }),
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(15000)]),
    });
    const outgoing = new Headers({ 'Cache-Control': 'no-store' });
    const contentType = response.headers.get('content-type');
    if (contentType) outgoing.set('Content-Type', contentType);
    for (const cookie of response.headers.getSetCookie()) outgoing.append('Set-Cookie', cookie);
    return new Response(response.body, { status: response.status, headers: outgoing });
  } catch {
    return Response.json(
      { message: 'The API is unavailable. Please try again.' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE, proxy as OPTIONS, proxy as HEAD };

// Stable workers.dev front door for a service exposed through a Cloudflare quick tunnel.
//
// Each deployment of this script serves one service (the SERVICE binding). The current
// *.trycloudflare.com origin lives in KV under that name; whoever restarts the tunnel posts
// the new origin to /__route with the service's UPDATE_SECRET.

const ROUTE_PATH = "/__route";
const KV_CACHE_TTL_SECONDS = 60;
const ALLOWED_UPSTREAM_SUFFIX = ".trycloudflare.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === ROUTE_PATH) {
      return updateRoute(request, env);
    }
    const origin = await env.ROUTES.get(env.SERVICE, { cacheTtl: KV_CACHE_TTL_SECONDS });
    if (!origin) {
      return text(503, `No tunnel registered for "${env.SERVICE}" yet. Run set-route.sh.`);
    }
    return proxy(request, url, origin, env.SERVICE);
  },
};

async function proxy(request, url, origin, service) {
  const headers = new Headers(request.headers);
  headers.delete("Host");
  headers.set("X-Forwarded-Host", url.host);
  headers.set("X-Forwarded-Proto", "https");
  let response;
  try {
    response = await fetch(new URL(url.pathname + url.search, origin), {
      method: request.method,
      headers,
      body: request.body,
      redirect: "manual",
    });
  } catch (error) {
    return text(502, `The "${service}" tunnel is not answering (${error.message}). Is it running?`);
  }
  const location = response.headers.get("Location");
  if (!location || !location.startsWith(origin)) {
    return response;
  }
  const rewritten = new Response(response.body, response);
  rewritten.headers.set("Location", url.origin + location.slice(origin.length));
  return rewritten;
}

async function updateRoute(request, env) {
  if (request.method !== "POST") {
    return text(405, "Use POST.");
  }
  if (!sameSecret(request.headers.get("Authorization") ?? "", `Bearer ${env.UPDATE_SECRET}`)) {
    return text(401, "Missing or wrong token.");
  }
  let target;
  try {
    target = new URL((await request.json()).url);
  } catch {
    return text(400, 'Body must be JSON: {"url": "https://<name>.trycloudflare.com"}');
  }
  if (target.protocol !== "https:" || !target.hostname.endsWith(ALLOWED_UPSTREAM_SUFFIX)) {
    return text(400, `Only https://*${ALLOWED_UPSTREAM_SUFFIX} upstreams are allowed.`);
  }
  await env.ROUTES.put(env.SERVICE, target.origin);
  return text(200, `${env.SERVICE} -> ${target.origin} (live everywhere within about a minute)`);
}

function sameSecret(given, expected) {
  const encoder = new TextEncoder();
  const a = encoder.encode(given);
  const b = encoder.encode(expected);
  return a.byteLength === b.byteLength && crypto.subtle.timingSafeEqual(a, b);
}

function text(status, body) {
  return new Response(`${body}\n`, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}

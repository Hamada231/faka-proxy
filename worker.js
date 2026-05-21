// Cloudflare Worker - Vodafone Egypt API Proxy
// انشره على: workers.cloudflare.com

addEventListener("fetch", event => {
  event.respondWith(handleRequest(event.request));
});

async function handleRequest(request) {
  // CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "*",
      }
    });
  }

  const url = new URL(request.url);
  // /proxy?url=ENCODED_TARGET_URL
  const target = url.searchParams.get("url");
  if (!target) return new Response("missing url", { status: 400 });

  // نسخ الهيدرز من الطلب الأصلي ماعدا host
  const headers = new Headers();
  for (const [k, v] of request.headers.entries()) {
    if (!["host", "origin", "referer"].includes(k.toLowerCase())) {
      headers.set(k, v);
    }
  }

  const body = request.method === "POST" ? await request.arrayBuffer() : undefined;

  const resp = await fetch(decodeURIComponent(target), {
    method: request.method,
    headers,
    body,
  });

  const respHeaders = new Headers(resp.headers);
  respHeaders.set("Access-Control-Allow-Origin", "*");

  return new Response(resp.body, {
    status: resp.status,
    headers: respHeaders,
  });
}

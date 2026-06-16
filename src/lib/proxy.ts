const RESPONSES_SUFFIX = "/responses";
const CHAT_COMPLETIONS_SUFFIX = "/chat/completions";

export const UPSTREAM_BASE_URL = "https://integrate.api.nvidia.com";

const CORS_ALLOW_HEADERS =
  "Content-Type, Authorization, api-key, Accept, Accept-Language";
const CORS_ALLOW_METHODS = "GET, POST, PUT, PATCH, DELETE, OPTIONS";

export function buildCorsHeaders(request: Request): Headers {
  const headers = new Headers();
  const origin = request.headers.get("origin");

  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
  } else {
    headers.set("Access-Control-Allow-Origin", "*");
  }

  headers.set("Access-Control-Allow-Methods", CORS_ALLOW_METHODS);
  headers.set("Access-Control-Allow-Headers", CORS_ALLOW_HEADERS);
  headers.set("Vary", "Origin");

  return headers;
}

export function mergeCorsHeaders(
  request: Request,
  responseHeaders: Headers,
): Headers {
  const corsHeaders = buildCorsHeaders(request);
  corsHeaders.forEach((value, key) => {
    responseHeaders.set(key, value);
  });
  return responseHeaders;
}

export function createPreflightResponse(request: Request): Response {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(request),
  });
}

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
]);

export function convertResponsesPath(pathname: string): string | null {
  if (!pathname.endsWith(RESPONSES_SUFFIX)) {
    return null;
  }

  return `${pathname.slice(0, -RESPONSES_SUFFIX.length)}${CHAT_COMPLETIONS_SUFFIX}`;
}

export function buildUpstreamUrl(
  upstreamBaseUrl: string,
  upstreamPath: string,
  search: string,
): string {
  const base = upstreamBaseUrl.replace(/\/$/, "");
  const path = upstreamPath.startsWith("/") ? upstreamPath : `/${upstreamPath}`;
  return `${base}${path}${search}`;
}

export function buildForwardHeaders(request: Request): Headers {
  const headers = new Headers();

  request.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      headers.set(key, value);
    }
  });

  return headers;
}

export async function proxyRequest(
  request: Request,
  upstreamUrl: string,
): Promise<Response> {
  const method = request.method;
  const headers = buildForwardHeaders(request);
  const hasBody = method !== "GET" && method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(upstreamUrl, {
      method,
      headers,
      body,
      redirect: "manual",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Upstream request failed";
    const headers = buildCorsHeaders(request);
    return Response.json(
      { error: "Failed to reach upstream API", detail: message, upstreamUrl },
      { status: 502, headers },
    );
  }

  const responseHeaders = new Headers();
  upstreamResponse.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      responseHeaders.set(key, value);
    }
  });

  mergeCorsHeaders(request, responseHeaders);

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: responseHeaders,
  });
}

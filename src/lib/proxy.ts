const RESPONSES_SUFFIX = "/responses";
const CHAT_COMPLETIONS_SUFFIX = "/chat/completions";

export const UPSTREAM_BASE_URL = "https://integrate.api.nvidia.com";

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
    return Response.json(
      { error: "Failed to reach upstream API", detail: message, upstreamUrl },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  upstreamResponse.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      responseHeaders.set(key, value);
    }
  });

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: responseHeaders,
  });
}

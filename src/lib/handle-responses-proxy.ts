import { NextRequest } from "next/server";
import {
  buildCorsHeaders,
  buildUpstreamUrl,
  convertResponsesPath,
  proxyRequest,
  UPSTREAM_BASE_URL,
} from "@/lib/proxy";

export async function handleResponsesProxy(
  request: NextRequest,
  requestPath: string,
) {
  const upstreamPath = convertResponsesPath(requestPath);

  if (!upstreamPath) {
    const headers = buildCorsHeaders(request);
    return Response.json(
      {
        error: "Only paths ending with /responses are supported",
        path: requestPath,
      },
      { status: 404, headers },
    );
  }

  const upstreamUrl = buildUpstreamUrl(
    UPSTREAM_BASE_URL,
    upstreamPath,
    request.nextUrl.search,
  );

  const response = await proxyRequest(request, upstreamUrl);
  const headers = new Headers(response.headers);
  headers.set("X-Upstream-Url", upstreamUrl);

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function createResponsesRouteHandlers(requestPath: string) {
  return {
    GET: (request: NextRequest) =>
      handleResponsesProxy(request, requestPath),
    POST: (request: NextRequest) =>
      handleResponsesProxy(request, requestPath),
    PUT: (request: NextRequest) =>
      handleResponsesProxy(request, requestPath),
    PATCH: (request: NextRequest) =>
      handleResponsesProxy(request, requestPath),
    DELETE: (request: NextRequest) =>
      handleResponsesProxy(request, requestPath),
  };
}

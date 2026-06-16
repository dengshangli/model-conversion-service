import { NextRequest } from "next/server";
import {
  buildCorsHeaders,
  buildUpstreamUrl,
  convertResponsesPath,
  createPreflightResponse,
  proxyRequest,
  UPSTREAM_BASE_URL,
} from "@/lib/proxy";

// Vercel: Hobby 最长 10s，Pro 可配置至 300s（见 vercel.json）
export const maxDuration = 60;
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

async function handleProxy(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const requestPath = `/${path.join("/")}`;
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

  return proxyRequest(request, upstreamUrl);
}

export async function GET(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  return handleProxy(request, context);
}

export async function OPTIONS(request: NextRequest) {
  return createPreflightResponse(request);
}

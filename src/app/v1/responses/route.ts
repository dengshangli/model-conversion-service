import { NextRequest } from "next/server";
import {
  createResponsesRouteHandlers,
  handleResponsesProxy,
} from "@/lib/handle-responses-proxy";
import { createPreflightResponse } from "@/lib/proxy";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

const REQUEST_PATH = "/v1/responses";
const handlers = createResponsesRouteHandlers(REQUEST_PATH);

export const GET = handlers.GET;
export const POST = handlers.POST;
export const PUT = handlers.PUT;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;

export async function OPTIONS(request: NextRequest) {
  return createPreflightResponse(request);
}

export async function HEAD(request: NextRequest) {
  return handleResponsesProxy(request, REQUEST_PATH);
}

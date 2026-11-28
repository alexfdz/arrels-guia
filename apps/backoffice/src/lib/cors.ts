import { NextResponse } from "next/server";

export const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Arrels-Admin-Pin",
  "Cache-Control": "no-store",
};

export function jsonWithCors(data: unknown, init?: { status?: number }) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: CORS_HEADERS,
  });
}

export function optionsCors() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

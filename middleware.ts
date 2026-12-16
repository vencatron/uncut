import type { NextRequest } from "next/server";

import { NextResponse } from "next/server";

import { LEGACY_CATEGORY_HANDLES } from "@/config/categories";

const LEGACY_HANDLES: readonly string[] = LEGACY_CATEGORY_HANDLES;

/**
 * Old catalog filters were /products?category=handle.
 * Send them to the collection page and drop the query string.
 * next.config redirects keep the original query, so this lives here.
 */
export function middleware(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category");

  if (!category || !LEGACY_HANDLES.includes(category)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();

  url.pathname = `/collections/${category}`;
  url.search = "";

  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: "/products",
};

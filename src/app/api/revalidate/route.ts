import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/properties";
import { secretMatches } from "@/lib/secrets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Refresh property data immediately after editing Google Sheets.
 *   GET/POST /api/revalidate?secret=REVALIDATE_SECRET
 * or header  x-revalidate-secret: REVALIDATE_SECRET
 * (The Google Apps Script in docs/GOOGLE_SHEETS_SETUP.md calls this on edit.)
 */
async function handle(req: NextRequest) {
  const provided = req.headers.get("x-revalidate-secret") ?? req.nextUrl.searchParams.get("secret");
  if (!secretMatches(provided, process.env.REVALIDATE_SECRET?.trim())) {
    return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
  }
  revalidateTag(CATALOG_TAG);
  revalidatePath("/", "layout");
  return NextResponse.json(
    { ok: true, message: "Property data will refresh on the next page load.", at: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export const GET = handle;
export const POST = handle;

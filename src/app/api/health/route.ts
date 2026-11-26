import { NextResponse } from "next/server";
import { getCatalogSafe, usingSampleData } from "@/lib/properties";
import { isSheetsConfigured } from "@/lib/googleSheets";
import { whatsappConfigStatus } from "@/lib/whatsapp";
import { isEmailConfigured } from "@/lib/email";
import { isInquiryLogConfigured } from "@/lib/inquiryStore";
import { site } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Configuration check for deployment testing. Reports WHICH integrations are
 * configured and whether data loads – never any secret values.
 * "configured" ≠ "working": always send a real test inquiry as well.
 */
export async function GET() {
  const { catalog, error } = await getCatalogSafe();
  const wa = whatsappConfigStatus();
  return NextResponse.json(
    {
      ok: !error,
      siteUrl: site.url,
      dataSource: usingSampleData() ? "demo-sample-data" : "google-sheets",
      googleSheetsConfigured: isSheetsConfigured(),
      catalog: catalog
        ? {
            totalRows: catalog.properties.length,
            available: catalog.properties.filter((p) => p.availability === "Available").length,
            societies: catalog.societies.length,
            dataWarnings: catalog.warnings.length,
            fetchedAt: catalog.fetchedAt,
          }
        : { error },
      cloudinaryCloudName: Boolean(process.env.CLOUDINARY_CLOUD_NAME?.trim()),
      whatsapp: { provider: wa.provider, configured: wa.configured, missing: wa.missing },
      inquiryLogConfigured: isInquiryLogConfigured(),
      fallbackEmailConfigured: isEmailConfigured(),
      maintenanceSecrets: {
        revalidate: Boolean(process.env.REVALIDATE_SECRET?.trim()),
        cron: Boolean(process.env.CRON_SECRET?.trim()),
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

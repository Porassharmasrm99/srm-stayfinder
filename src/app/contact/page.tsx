import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Mail, MessageCircle, Phone } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact / Send an Inquiry",
  description: "Send a general inquiry to SRM StayFinder. Share your name and WhatsApp number and the property owner will contact you.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        title="Contact / Inquiry"
        description="Can't find what you need, or have a general question? Send your details and the owner will contact you on WhatsApp."
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact" }]}
      />
      <div className="container-page section grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="card p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-xl font-bold text-navy-950">
              <MessageCircle className="h-6 w-6 text-whatsapp" aria-hidden /> General inquiry
            </h2>
            <p className="mt-1 text-sm text-navy-600">
              Interested in a specific property? Open it and use its <strong>Send Inquiry</strong> button so the owner knows which one.
            </p>
            <div className="mt-6">
              <InquiryForm propertyId="GENERAL" summary={{ label: "General inquiry – SRM StayFinder" }} />
            </div>
          </div>
        </div>

        <aside className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <h2 className="text-lg font-bold text-navy-950">Browse listings</h2>
            <ul className="mt-4 space-y-3 text-navy-800">
              <li><Link href="/societies" className="inline-flex items-center gap-2 hover:underline"><Building2 className="h-4 w-4" aria-hidden /> Societies</Link></li>
              <li><Link href="/pgs" className="inline-flex items-center gap-2 hover:underline"><Building2 className="h-4 w-4" aria-hidden /> PGs</Link></li>
              <li><Link href="/independent-houses" className="inline-flex items-center gap-2 hover:underline"><Building2 className="h-4 w-4" aria-hidden /> Independent Houses</Link></li>
            </ul>
          </div>
          {(site.contactPhone || site.contactEmail) && (
            <div className="card p-6">
              <h2 className="text-lg font-bold text-navy-950">Contact details</h2>
              <ul className="mt-4 space-y-3 text-navy-800">
                {site.contactPhone && (
                  <li>
                    <a href={`tel:${site.contactPhone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:underline">
                      <Phone className="h-4 w-4" aria-hidden /> {site.contactPhone}
                    </a>
                  </li>
                )}
                {site.contactEmail && (
                  <li>
                    <a href={`mailto:${site.contactEmail}`} className="inline-flex items-center gap-2 hover:underline">
                      <Mail className="h-4 w-4" aria-hidden /> {site.contactEmail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}

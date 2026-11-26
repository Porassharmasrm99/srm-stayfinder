"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { InquiryModal } from "./InquiryModal";
import type { InquirySummary } from "./InquiryForm";

interface Props {
  propertyId: string;
  summary: InquirySummary;
  /** Shows a sticky bottom bar on phones in addition to the main button. */
  stickyMobileBar?: boolean;
  rentShort?: string;
}

/** "Send Inquiry" button(s) sharing a single inquiry modal. */
export function InquiryButton({ propertyId, summary, stickyMobileBar = false, rentShort }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="btn-whatsapp w-full py-4 text-base shadow-sm"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <MessageCircle className="h-5 w-5" aria-hidden /> Send Inquiry
      </button>

      {stickyMobileBar && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-navy-100 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            {rentShort && (
              <p className="text-sm text-navy-700">
                <span className="text-lg font-extrabold text-navy-950">{rentShort}</span>/month
              </p>
            )}
            <button
              type="button"
              className="btn-whatsapp flex-1 py-3 sm:flex-none"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
            >
              <MessageCircle className="h-5 w-5" aria-hidden /> Send Inquiry
            </button>
          </div>
        </div>
      )}

      <InquiryModal open={open} onClose={() => setOpen(false)} propertyId={propertyId} summary={summary} />
    </>
  );
}

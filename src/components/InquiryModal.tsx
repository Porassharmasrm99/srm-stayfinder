"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { InquiryForm, type InquirySummary } from "./InquiryForm";

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  propertyId: string;
  summary: InquirySummary;
}

/**
 * Accessible modal built on the native <dialog> element (focus trapping,
 * Esc to close and inert background are handled by the browser).
 */
export function InquiryModal({ open, onClose, propertyId, summary }: InquiryModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  // Remount the form each time the modal opens so state starts fresh.
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setFormKey((k) => k + 1);
      dialog.showModal();
      document.body.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleClose = useCallback(() => {
    document.body.style.overflow = "";
    onClose();
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="inquiry-title"
      onClose={handleClose}
      onClick={(e) => {
        // Click on the backdrop (outside the panel) closes the modal
        if (e.target === ref.current) ref.current?.close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 shadow-2xl"
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id="inquiry-title" className="flex items-center gap-2 text-xl font-bold text-navy-950">
            <MessageCircle className="h-6 w-6 text-whatsapp" aria-hidden /> Send Inquiry
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="-mr-2 -mt-1 inline-flex h-10 w-10 items-center justify-center rounded-full text-navy-600 hover:bg-navy-50"
            aria-label="Close inquiry form"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>
        <p className="mt-1 text-sm text-navy-600">Share your details and the property owner will contact you on WhatsApp.</p>
        <div className="mt-5">
          {open && (
            <InquiryForm
              key={formKey}
              propertyId={propertyId}
              summary={summary}
              onClose={() => ref.current?.close()}
              autoFocus
            />
          )}
        </div>
      </div>
    </dialog>
  );
}

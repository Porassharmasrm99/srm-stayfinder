"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send, ShieldCheck } from "lucide-react";
import { MIN_FILL_MS, validateName, validatePhone } from "@/lib/validation";
import type { FieldErrors } from "@/types/inquiry";

export const SUCCESS_MESSAGE = "Your inquiry has been submitted successfully! We will contact you shortly.";
export const FAILURE_MESSAGE = "Unable to submit your inquiry right now. Please try again.";

export interface InquirySummary {
  label: string;
  rent?: string;
  id?: string;
}

interface InquiryFormProps {
  propertyId: string;
  summary?: InquirySummary;
  onClose?: () => void;
  autoFocus?: boolean;
}

type Status = "idle" | "submitting" | "success" | "error";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function InquiryForm({ propertyId, summary, onClose, autoFocus = false }: InquiryFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const startedAt = useRef(Date.now());
  const inFlight = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    if (autoFocus) nameRef.current?.focus();
  }, [autoFocus]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current) return; // prevent duplicate submissions

    const n = validateName(name);
    const p = validatePhone(phone);
    const fieldErrors: FieldErrors = {};
    if (n.error) fieldErrors.name = n.error;
    if (p.error) fieldErrors.phone = p.error;
    setErrors(fieldErrors);
    if (fieldErrors.name || fieldErrors.phone) {
      (fieldErrors.name ? nameRef.current : document.getElementById(`phone-${propertyId}`))?.focus();
      return;
    }

    inFlight.current = true;
    setStatus("submitting");
    setMessage("");
    try {
      const elapsed = Date.now() - startedAt.current;
      if (elapsed < MIN_FILL_MS) await sleep(MIN_FILL_MS - elapsed);

      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: n.value, phone: p.value, propertyId, company, startedAt: startedAt.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; errors?: FieldErrors };

      if (res.ok && data.ok) {
        setStatus("success");
        setMessage(SUCCESS_MESSAGE);
        return;
      }
      if (data.errors) setErrors(data.errors);
      setStatus("error");
      setMessage(data.message || FAILURE_MESSAGE);
    } catch {
      setStatus("error");
      setMessage(FAILURE_MESSAGE);
    } finally {
      inFlight.current = false;
    }
  }

  if (status === "success") {
    return (
      <div className="py-4 text-center" role="status" aria-live="polite">
        <CheckCircle2 className="mx-auto h-14 w-14 text-whatsapp" aria-hidden />
        <p className="mt-4 text-lg font-semibold text-navy-950">{message}</p>
        {summary && <p className="mt-2 text-sm text-navy-600">Inquiry for {summary.label}</p>}
        {onClose && (
          <button type="button" className="btn-primary mt-6 w-full sm:w-auto" onClick={onClose}>
            Close
          </button>
        )}
      </div>
    );
  }

  const submitting = status === "submitting";
  const nameId = `name-${propertyId}`;
  const phoneId = `phone-${propertyId}`;

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={submitting}>
      {summary && (
        <div className="mb-5 rounded-xl bg-sky-100 p-4 text-sm">
          <p className="text-navy-950">
            <span className="font-semibold">Property:</span> {summary.label}
          </p>
          {summary.rent && (
            <p className="mt-1 text-navy-950">
              <span className="font-semibold">Rent:</span> {summary.rent}
            </p>
          )}
          {summary.id && <p className="mt-1 text-navy-600">Property ID: {summary.id}</p>}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label htmlFor={nameId} className="mb-1.5 block text-sm font-semibold text-navy-900">
            Customer Name <span className="text-red-600" aria-hidden>*</span>
          </label>
          <input
            ref={nameRef}
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            maxLength={60}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${nameId}-error` : undefined}
            className={`input ${errors.name ? "input-error" : ""}`}
            placeholder="Your full name"
            disabled={submitting}
          />
          {errors.name && (
            <p id={`${nameId}-error`} className="mt-1.5 text-sm text-red-700">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={phoneId} className="mb-1.5 block text-sm font-semibold text-navy-900">
            WhatsApp Number <span className="text-red-600" aria-hidden>*</span>
          </label>
          <input
            id={phoneId}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={20}
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={`${phoneId}-hint${errors.phone ? ` ${phoneId}-error` : ""}`}
            className={`input ${errors.phone ? "input-error" : ""}`}
            placeholder="+91 98765 43210"
            disabled={submitting}
          />
          <p id={`${phoneId}-hint`} className="mt-1.5 text-xs text-navy-500">
            10-digit Indian mobile number. +91 is optional.
          </p>
          {errors.phone && (
            <p id={`${phoneId}-error`} className="mt-1 text-sm text-red-700">
              {errors.phone}
            </p>
          )}
        </div>

        {/* Honeypot: hidden from people, tempting for bots */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor={`hpx-${propertyId}`}>Leave this empty</label>
          <input
            id={`hpx-${propertyId}`}
            name="hpx_field"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
      </div>

      {status === "error" && message && (
        <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">
          {message}
        </p>
      )}

      <button type="submit" className="btn-whatsapp mt-5 w-full py-3.5 text-base" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Submitting…
          </>
        ) : (
          <>
            <Send className="h-5 w-5" aria-hidden /> Submit Inquiry
          </>
        )}
      </button>

      <p className="mt-4 flex gap-2 text-xs leading-5 text-navy-600">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-navy-400" aria-hidden />
        <span>
          By submitting this inquiry, you agree that your name and WhatsApp number may be used to contact you regarding this
          property. See our{" "}
          <Link href="/privacy" className="underline hover:text-navy-900">
            Privacy Policy
          </Link>
          .
        </span>
      </p>
    </form>
  );
}

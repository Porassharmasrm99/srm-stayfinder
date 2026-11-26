import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms for using the SRM StayFinder property catalogue.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <PageHeader title="Terms and Conditions" crumbs={[{ href: "/", label: "Home" }, { label: "Terms and Conditions" }]} />
      <article className="container-page section prose-simple max-w-3xl">
        <p>
          <em>Template – please review with the property owner (and a legal adviser if needed) before going live.</em>
        </p>
        <h2>About this website</h2>
        <p>
          {site.name} is an informational catalogue of rental properties near SRM University, {site.locality}. Sending an inquiry does not
          reserve, book or guarantee any property.
        </p>
        <h2>Listing information</h2>
        <p>
          Rents, availability, photos and details are provided in good faith and may change without notice. Please confirm all details,
          including rent, deposit, maintenance charges and terms, directly with the owner before making any decision or payment.
        </p>
        <h2>Payments</h2>
        <p>No payments are taken through this website. Never pay anyone who contacts you claiming to represent us without verifying them first.</p>
        <h2>Acceptable use</h2>
        <p>Do not submit false information, spam, or inquiries on behalf of others without their permission.</p>
        <h2>Liability</h2>
        <p>
          We are not responsible for agreements made between tenants and property owners. To the extent permitted by law, we are not liable
          for any loss arising from use of this website.
        </p>
        <h2>Privacy</h2>
        <p>See our Privacy Policy for how inquiry information is handled.</p>
      </article>
    </>
  );
}

import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How SRM StayFinder handles the name and WhatsApp number you share when sending a property inquiry.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy Policy" crumbs={[{ href: "/", label: "Home" }, { label: "Privacy Policy" }]} />
      <article className="container-page section prose-simple max-w-3xl">
        <p>
          <em>Template – please review with the property owner (and a legal adviser if needed) before going live.</em>
        </p>
        <p>
          {site.name} (“we”, “us”) is a property catalogue for rental homes near SRM University, {site.locality}. This policy explains what
          information we collect and how we use it.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li>When you send an inquiry: your <strong>name</strong> and <strong>WhatsApp number</strong>, and the property you asked about.</li>
          <li>Basic technical data needed to run and protect the website (such as IP address, used temporarily for spam and abuse prevention).</li>
        </ul>
        <p>We do not ask you to create an account, and we do not collect passwords, payment details or any other personal information.</p>

        <h2>How we use it</h2>
        <ul>
          <li>To pass your inquiry to the property owner so they can contact you about the property, including by WhatsApp or phone.</li>
          <li>To keep a private record of inquiries so none are lost if a notification fails.</li>
        </ul>
        <p>We do not sell your information or use it for unrelated marketing.</p>

        <h2>Who processes it</h2>
        <p>
          To deliver inquiries we use service providers that process data on our behalf: website hosting, a WhatsApp Business messaging
          provider, an automation service, Google Sheets (private inquiry log) and an email service for backup notifications. Property
          photos and videos are served by Cloudinary.
        </p>

        <h2>How long we keep it</h2>
        <p>Inquiry records are kept only as long as needed to respond to you and manage the rental, after which they are deleted.</p>

        <h2>Your choices</h2>
        <p>
          You can ask us to stop contacting you or to delete your inquiry details at any time
          {site.contactEmail ? (
            <>
              {" "}by emailing <a className="underline" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
            </>
          ) : (
            " by replying to our WhatsApp message"
          )}
          .
        </p>

        <h2>Changes</h2>
        <p>We may update this policy from time to time. The latest version is always on this page.</p>
      </article>
    </>
  );
}

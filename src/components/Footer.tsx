import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-navy-950 text-navy-100">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-6 text-navy-200">
            {site.tagline}. Rental societies, PG accommodations and independent houses near SRM University, {site.locality}.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Properties</h2>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link className="hover:text-white" href="/societies">Societies</Link></li>
            <li><Link className="hover:text-white" href="/pgs">PGs</Link></li>
            <li><Link className="hover:text-white" href="/independent-houses">Independent Houses</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <Link href="/contact" className="inline-flex items-center gap-2 font-medium text-green-300 hover:text-green-200">
                <MessageCircle className="h-4 w-4" aria-hidden /> Send a WhatsApp inquiry
              </Link>
            </li>
            {site.contactPhone && (
              <li>
                <a href={`tel:${site.contactPhone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 hover:text-white">
                  <Phone className="h-4 w-4" aria-hidden /> {site.contactPhone}
                </a>
              </li>
            )}
            {site.contactEmail && (
              <li>
                <a href={`mailto:${site.contactEmail}`} className="inline-flex items-center gap-2 hover:text-white">
                  <Mail className="h-4 w-4" aria-hidden /> {site.contactEmail}
                </a>
              </li>
            )}
            <li><Link className="hover:text-white" href="/privacy">Privacy Policy</Link></li>
            <li><Link className="hover:text-white" href="/terms">Terms and Conditions</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-5 text-xs text-navy-300">© {year} {site.name}. All rights reserved.</p>
      </div>
    </footer>
  );
}

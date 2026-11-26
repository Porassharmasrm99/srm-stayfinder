import { ArrowDown, MapPin } from "lucide-react";
import { site } from "@/lib/site";
import { optimizeImage } from "@/lib/cloudinary";

export function Hero({ imageUrl }: { imageUrl?: string }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-sky-100 to-white">
      <div className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:py-20">
        <div>
          <p className="chip bg-white text-navy-700 shadow-sm">
            <MapPin className="h-3.5 w-3.5" aria-hidden /> Near SRM University, {site.locality}
          </p>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-navy-950 sm:text-5xl">
            {site.tagline}
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-navy-700">{site.intro}</p>
          <p className="mt-2 max-w-xl text-base leading-7 text-navy-600">
            Browse photos and complete details, then send an inquiry straight to the property owner – no sign-up needed.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#categories" className="btn-primary px-6 py-3.5 text-base">
              Browse Properties <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl shadow-card-hover ring-1 ring-navy-100">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={optimizeImage(imageUrl, 1200, { height: 900, crop: "fill" })}
                alt="Apartments near SRM University, Potheri"
                className="h-full w-full object-cover"
                fetchPriority="high"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src="/images/hero-illustration.svg"
                alt="Illustration of apartments and houses near SRM"
                className="h-full w-full object-cover"
                fetchPriority="high"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

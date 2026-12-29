import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** The home page's way into /portfolio: one large panel, all of it a link. */
export default function PortfolioLink() {
  return (
    <section id="portfolio" className="scroll-mt-24 bg-white py-12 sm:py-20 lg:py-24">
      <div className="container-site">
        <Link
          href="/portfolio"
          prefetch={true}
          className="group relative block overflow-hidden rounded-[28px] bg-ink text-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent lg:h-[460px] lg:rounded-[36px]"
        >
          <div className="relative z-10 px-6 pt-9 sm:px-12 sm:pt-14 lg:flex lg:h-full lg:w-[42%] lg:flex-col lg:justify-center lg:pt-0 lg:pl-16 lg:pr-0">
            <h2 className="font-display text-[2.35rem] font-bold leading-none tracking-[-0.04em] sm:text-6xl">See our portfolio</h2>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-white/75 sm:text-lg">
              Business websites, a CRM and billing software. All real, all made by us.
            </p>
            <span className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-ink transition-colors group-hover:bg-accent group-hover:text-white sm:text-base">
              Open portfolio
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </div>

          {/* Real screens, cut off by the bottom edge of the panel */}
          <div className="relative mt-9 h-[250px] sm:h-[340px] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:w-[56%]" aria-hidden>
            <div className="absolute left-[24%] top-0 w-[125%] overflow-hidden rounded-xl shadow-2xl transition-transform duration-500 group-hover:-translate-y-2 sm:left-[22%] sm:w-[90%] lg:left-[16%] lg:top-16 lg:w-[112%]">
              <Image unoptimized src="/portfolio/ghargharana-crm.webp" width={1600} height={1000} alt="" className="block h-auto w-full" />
            </div>
            <div className="absolute left-6 top-7 h-[420px] w-[132px] overflow-hidden rounded-[24px] border-[5px] border-[#2a2f3c] bg-[#2a2f3c] shadow-2xl transition-transform duration-500 group-hover:-translate-y-4 sm:left-12 sm:w-[172px] lg:left-0 lg:top-32 lg:w-[186px]">
              <Image unoptimized src="/portfolio/reliant-phone.webp" width={600} height={7788} alt="" className="block h-auto w-full rounded-[18px]" />
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}

"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

if (typeof window !== "undefined") {
  ScrollTrigger.config({ ignoreMobileResize: true });
}

const PLATES = [
  { src: "/zara14.webp", name: "Structured Wool Blazer", cls: "md:col-span-6" },
  { src: "/zara12.webp", name: "Relaxed Linen Shirt", cls: "md:col-span-5 md:col-start-8 md:mt-24" },
  { src: "/zara11.webp", name: "Evening Noir Coat", cls: "md:col-span-7 md:col-start-2" },
  { src: "/zara16.webp", name: "Pleated Wide Trousers", cls: "md:col-span-4 md:col-start-9 md:mt-20" },
  { src: "/zara20.webp", name: "Draped Column Dress", cls: "md:col-span-8 md:col-start-3 md:mt-6" },
];

const Paralax = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-entry]", root).forEach((entry, i) => {
          const plate = entry.querySelector<HTMLElement>("[data-plate]");
          const img = entry.querySelector<HTMLElement>("[data-img]");
          const label = entry.querySelector<HTMLElement>("[data-label]");

          if (plate) {
            gsap.fromTo(
              plate,
              {
                clipPath:
                  i % 2 === 0 ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)",
              },
              {
                clipPath: "inset(0% 0% 0% 0%)",
                ease: "power2.out",
                scrollTrigger: {
                  trigger: entry,
                  start: "top 90%",
                  end: "top 42%",
                  scrub: 0.7,
                },
              },
            );
          }

          if (img) {
            gsap.fromTo(
              img,
              { scale: 1.06, y: i % 2 === 0 ? -14 : 14 },
              {
                scale: 1,
                y: i % 2 === 0 ? 14 : -14,
                ease: "none",
                scrollTrigger: {
                  trigger: entry,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.85,
                },
              },
            );
          }

          if (label) {
            gsap.fromTo(
              label,
              { y: 16, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.65,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: label,
                  start: "top 94%",
                  once: true,
                },
              },
            );
          }
        });
      }, root);

      return () => ctx.revert();
    });

    const refresh = () => ScrollTrigger.refresh();
    const timer = window.setTimeout(refresh, 250);
    window.addEventListener("load", refresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-[#FBF3E4] px-5 py-20 text-[#111] sm:px-10 lg:px-[6%] lg:py-28"
    >
      <div className="mx-auto grid w-full max-w-[1380px] grid-cols-1 gap-y-16 md:grid-cols-12 md:gap-x-8 md:gap-y-24">
        {PLATES.map((p, i) => (
          <figure key={p.src} data-entry className={`m-0 flex flex-col ${p.cls}`}>
            <div
              data-plate
              className="overflow-hidden bg-black/5 will-change-[clip-path]"
            >
              <div data-img className="w-full will-change-transform">
                <Image
                  src={p.src}
                  alt={p.name}
                  width={1400}
                  height={1800}
                  sizes="(max-width: 768px) 95vw, 55vw"
                  className="block h-auto w-full object-contain"
                  priority={i === 0}
                />
              </div>
            </div>

            <figcaption
              data-label
              className="mt-3 font-[didot] text-lg tracking-[0.01em] text-[#111] sm:text-xl"
            >
              {p.name}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};

export default Paralax;
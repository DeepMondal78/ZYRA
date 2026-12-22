"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

interface DressStudy {
  title: string;
  img: string;
  video: string;
  description: string;
  wrap: string;
  mt: string;
  sp: number;
}

const VIDEO_ASPECT = "aspect-[3/4]";

const dresses: DressStudy[] = [
  {
    title: "Structured Wool Coat",
    img: "/girlsimage1.webp",
    video: "/girlsvideo1.mp4",
    description: "Sharp shoulder tailoring with a clean drape that holds its line through long days.",
    wrap: "lg:col-span-6 lg:col-start-1",
    mt: "",
    sp: 24,
  },
  {
    title: "Raw Linen Column",
    img: "/boysimage1.webp",
    video: "/boysvideo1.mp4",
    description: "Breathable open weave that softens with every wear and moves without stiffness.",
    wrap: "lg:col-span-5 lg:col-start-8",
    mt: "lg:mt-20",
    sp: 34,
  },
  {
    title: "Hand-Finished Atelier Set",
    img: "/boysimage2.webp",
    video: "/boysvideo2.mp4",
    description: "Interior bound seams, horn buttons, and balanced proportion from collar to hem.",
    wrap: "lg:col-span-5 lg:col-start-2",
    mt: "lg:mt-8",
    sp: 28,
  },
  {
    title: "Nocturne Silk Dress",
    img: "/girlsimage2.webp",
    video: "/girlsvideo2.mp4",
    description: "Liquid bias cut engineered to catch low evening light and settle quietly around the frame.",
    wrap: "lg:col-span-6 lg:col-start-7",
    mt: "lg:mt-16",
    sp: 38,
  },
  {
    title: "Archive Trench Study",
    img: "/girlsimage3.webp",
    video: "/girlsvideo3.mp4",
    description: "Storm-flap architecture reimagined in heavyweight cotton gabardine for multi-season wear.",
    wrap: "lg:col-span-6 lg:col-start-4",
    mt: "lg:mt-12",
    sp: 30,
  },
  {
    title: "Sculpted Poplin Shirtdress",
    img: "/girlsimage4.webp",
    video: "/girlsvideo4.mp4",
    description: "Crisp placket tension and elongated cuffs designed to stay composed from studio to dinner.",
    wrap: "lg:col-span-6 lg:col-start-7",
    mt: "lg:mt-6",
    sp: 26,
  },
  {
    title: "Brushed Twill Overshirt",
    img: "/girlsimage5.webp",
    video: "/girlsvideo5.mp4",
    description: "Mid-weight brushed cotton with understated welt pockets and a relaxed boxy drop.",
    wrap: "lg:col-span-5 lg:col-start-1",
    mt: "lg:mt-16",
    sp: 32,
  },
  {
    title: "Double-Breasted Salon Suit",
    img: "/girlsimage6.webp",
    video: "/girlsvideo6.mp4",
    description: "Soft canvas construction with peak lapels that lengthen the torso without excess bulk.",
    wrap: "lg:col-span-6 lg:col-start-6",
    mt: "lg:mt-4",
    sp: 36,
  },
  {
    title: "Velvet Cowl Evening Gown",
    img: "/girlsimage7.webp",
    video: "/girlsvideo7.mp4",
    description: "Deep pile matte finish that gathers gently at the hip and trails with quiet weight.",
    wrap: "lg:col-span-5 lg:col-start-2",
    mt: "lg:mt-14",
    sp: 28,
  },
  {
    title: "Belted Gabardine Duster",
    img: "/girlsimage8.webp",
    video: "/girlsvideo8.mp4",
    description: "Full-length outer layer with an inverted back pleat for fluid stride and silhouette.",
    wrap: "lg:col-span-6 lg:col-start-3",
    mt: "lg:mt-10",
    sp: 30,
  },
];

const DressLookbookSection = () => {
  const rootRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-head-line]",
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          stagger: 0.14,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: "[data-head]",
            start: "top 92%",
            once: true,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>("[data-dress-card]", root).forEach((card, index) => {
        const videoBox = card.querySelector<HTMLElement>("[data-video-wrap]");
        const imageBox = card.querySelector<HTMLElement>("[data-img-wrap]");
        const imageEl = card.querySelector<HTMLElement>("[data-img]");
        const copyBox = card.querySelector<HTMLElement>("[data-copy]");
        const sp = Number(card.dataset.sp || 28);
        const videoEl = videoRefs.current[index];

        if (isDesktop) {
          gsap.fromTo(
            card,
            { y: sp * 0.5 },
            {
              y: -sp * 0.5,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.85,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        if (videoBox) {
          gsap.fromTo(
            videoBox,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.05,
              ease: "power4.inOut",
              clearProps: "clipPath",
              scrollTrigger: {
                trigger: card,
                start: "top 92%",
                once: true,
              },
            },
          );
        }

        if (imageBox) {
          gsap.fromTo(
            imageBox,
            { y: 24, opacity: 1 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: card,
                start: "top 90%",
                once: true,
              },
            },
          );
        }

        if (imageEl && isDesktop) {
          gsap.fromTo(
            imageEl,
            { yPercent: -8, scale: 1.14 },
            {
              yPercent: 8,
              scale: 1.02,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        if (copyBox) {
          gsap.fromTo(
            copyBox,
            { y: 18, opacity: 1 },
            {
              y: 0,
              opacity: 1,
              duration: 0.8,
              delay: 0.08,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: card,
                start: "top 90%",
                once: true,
              },
            },
          );
        }

        if (videoEl) {
          ScrollTrigger.create({
            trigger: card,
            start: "top 80%",
            end: "bottom 20%",
            onEnter: () => {
              videoEl.play().catch(() => {});
            },
            onEnterBack: () => {
              videoEl.play().catch(() => {});
            },
            onLeave: () => {
              videoEl.pause();
            },
            onLeaveBack: () => {
              videoEl.pause();
            },
          });
        }
      });
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    const timer = window.setTimeout(refresh, 250);
    window.addEventListener("load", refresh);
    window.addEventListener("resize", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", refresh);
      window.removeEventListener("resize", refresh);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="collection"
      className="relative w-full overflow-x-clip bg-[#ffefef] px-5 py-20 text-black sm:px-10 md:py-28 lg:px-[6%]"
    >
      <div
        data-head
        className="mb-16 flex flex-col gap-5 sm:mb-20 lg:mb-28 lg:flex-row lg:items-end lg:justify-between"
      >
        <h2
          className="m-0 font-[didot] text-black"
          style={{
            fontSize: "clamp(3.2rem, 9.5vw, 11rem)",
            lineHeight: 0.9,
            letterSpacing: "-0.025em",
          }}
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-head-line className="block">
              Dress Studies
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-head-line className="block italic text-black/65">
              in Motion
            </span>
          </span>
        </h2>

        <p className="max-w-75 font-[didot] text-lg italic leading-relaxed text-black/70 lg:text-right">
          Each silhouette paired with its note and runway film.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-y-24 lg:grid-flow-dense lg:grid-cols-12 lg:gap-x-10 lg:gap-y-24">
        {dresses.map((dress, i) => (
          <article
            key={`${dress.title}-${i}`}
            data-dress-card
            data-sp={dress.sp}
            className={`m-0 ${dress.wrap} ${dress.mt}`}
          >
            <div className="grid grid-cols-1 items-start gap-6 sm:grid-cols-12">
              <div
                data-video-wrap
                className={`relative ${VIDEO_ASPECT} w-full overflow-hidden bg-black/10 sm:col-span-7`}
              >
                <video
                  ref={(el) => {
                    videoRefs.current[i] = el;
                  }}
                  src={dress.video}
                  poster={dress.img}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col gap-5 sm:col-span-5">
                <div
                  data-img-wrap
                  className="relative aspect-3/4 w-full overflow-hidden bg-black/5"
                >
                  <div data-img className="relative h-full w-full">
                    <Image
                      src={dress.img}
                      alt={dress.title}
                      fill
                      sizes="(min-width: 1024px) 28vw, (min-width: 640px) 42vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                </div>

                <div data-copy>
                  <h3 className="m-0 font-[didot] text-2xl italic leading-tight text-black sm:text-3xl">
                    {dress.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-black/70">
                    {dress.description}
                  </p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default DressLookbookSection;
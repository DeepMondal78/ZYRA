"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STATEMENT = [
  { t: "Clothes" },
  { t: "should" },
  { t: "feel" },
  { t: "like" },
  { t: "a" },
  { t: "quiet", i: true },
  { t: "decision.", i: true },
  { t: "We" },
  { t: "cut" },
  { t: "fewer" },
  { t: "pieces," },
  { t: "in" },
  { t: "better" },
  { t: "cloth," },
  { t: "made" },
  { t: "to" },
  { t: "be" },
  { t: "worn" },
  { t: "for" },
  { t: "years.", i: true },
];

const videos = [
  {
    src: "/housevideo1.mp4",
    label: "The Cut",
    note: "Structured shoulder, soft hand",
    wrap: "lg:col-span-5 lg:col-start-1",
    ar: "aspect-[3/4]",
    ratio: "3 / 4",
    mt: "",
    sp: 22,
  },
  {
    src: "/housevideo2.mp4",
    label: "The Cloth",
    note: "Wool, linen and silk blends",
    wrap: "lg:col-span-4 lg:col-start-8",
    ar: "aspect-[4/5]",
    ratio: "4 / 5",
    mt: "lg:mt-16",
    sp: 36,
  },
  {
    src: "/housevideo3.mp4",
    label: "The Detail",
    note: "Finished by hand, seam by seam",
    wrap: "lg:col-span-4 lg:col-start-2",
    ar: "aspect-[4/5]",
    ratio: "4 / 5",
    mt: "lg:mt-4",
    sp: 28,
  },
  {
    src: "/housevideo4.mp4",
    label: "The Evening",
    note: "Drape that holds the room",
    wrap: "lg:col-span-5 lg:col-start-7",
    ar: "aspect-[3/4]",
    ratio: "3 / 4",
    mt: "lg:mt-12",
    sp: 40,
  },
];

const BrandStory = () => {
  const rootRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    videoRefs.current.forEach((vid) => {
      if (!vid) return;
      vid.muted = true;
      vid.defaultMuted = true;
      vid.playsInline = true;
      vid.load();
      vid.play().catch(() => {});
    });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-h]",
        { yPercent: 115, skewY: 4, opacity: 0 },
        {
          yPercent: 0,
          skewY: 0,
          opacity: 1,
          duration: 1.15,
          stagger: 0.14,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: "[data-head]",
            start: "top 88%",
            once: true,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>("[data-up]", root).forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
            },
          },
        );
      });

      const words = gsap.utils.toArray<HTMLElement>("[data-w]", root);
      gsap.set(words, { opacity: 0.16, y: 14 });
      gsap.to(words, {
        opacity: 1,
        y: 0,
        ease: "none",
        stagger: { each: 0.04, from: "start" },
        scrollTrigger: {
          trigger: "[data-statement]",
          start: "top 85%",
          end: "bottom 50%",
          scrub: 0.65,
        },
      });

      gsap.utils.toArray<HTMLElement>("[data-fig]", root).forEach((fig, index) => {
        const sp = Number(fig.dataset.sp || 28);
        const clip = fig.querySelector<HTMLElement>("[data-clip]");
        const media = fig.querySelector<HTMLElement>("[data-video]");
        const meta = fig.querySelector<HTMLElement>("[data-meta]");
        const videoEl = videoRefs.current[index];

        if (clip) {
          gsap.fromTo(
            clip,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.25,
              ease: "power4.inOut",
              clearProps: "clipPath",
              scrollTrigger: {
                trigger: fig,
                start: "top 88%",
                once: true,
              },
            },
          );
        }

        if (media) {
          gsap.fromTo(
            media,
            { yPercent: -10, scale: 1.18 },
            {
              yPercent: 10,
              scale: 1.02,
              ease: "none",
              scrollTrigger: {
                trigger: fig,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.85,
              },
            },
          );
        }

        if (meta) {
          gsap.fromTo(
            meta,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              delay: 0.18,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: fig,
                start: "top 85%",
                once: true,
              },
            },
          );
        }

        gsap.fromTo(
          fig,
          { y: sp * 0.55 },
          {
            y: -sp * 0.55,
            ease: "none",
            scrollTrigger: {
              trigger: fig,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.9,
            },
          },
        );

        if (videoEl) {
          ScrollTrigger.create({
            trigger: fig,
            start: "top 95%",
            end: "bottom 5%",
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

      const closeLines = gsap.utils.toArray<HTMLElement>("[data-close-line]", root);
      if (closeLines.length) {
        gsap.fromTo(
          closeLines,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 1.05,
            stagger: 0.12,
            ease: "power4.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: "[data-close]",
              start: "top 90%",
              once: true,
            },
          },
        );
      }
    }, root);

    const refresh = () => ScrollTrigger.refresh();
    const timer = window.setTimeout(refresh, 250);
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative w-full overflow-x-clip bg-[#FBF3E4] px-5 py-16 text-black sm:px-10 md:py-24 lg:px-[6%]"
    >
      <div data-head className="relative mb-12 sm:mb-16 lg:mb-20">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h2
            className="m-0 font-[didot] text-black"
            style={{
              fontSize: "clamp(3.6rem, 10.6vw, 12.5rem)",
              lineHeight: 0.86,
              letterSpacing: "-0.03em",
            }}
          >
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-h className="block">
                The House
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-h className="block pl-[0.1em] text-black/65">
                of ZYRA
              </span>
            </span>
          </h2>

          <p
            data-up
            className="max-w-67.5 font-[didot] text-lg italic leading-relaxed text-black/70 lg:pb-2 lg:text-right"
          >
            Quiet proportions cut slowly for daily permanence.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-290 py-4 sm:py-6">
        <p
          data-statement
          aria-label={STATEMENT.map((w) => w.t).join(" ")}
          className="m-0 font-[didot] text-black"
          style={{
            fontSize: "clamp(2rem, 5.1vw, 5.8rem)",
            lineHeight: 1.07,
            letterSpacing: "-0.02em",
          }}
        >
          {STATEMENT.map((w, i) => (
            <span
              key={i}
              data-w
              aria-hidden="true"
              className={`mr-[0.22em] inline-block will-change-transform ${w.i ? "italic" : ""}`}
            >
              {w.t}
            </span>
          ))}
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-y-14 sm:mt-20 lg:mt-24 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-8">
        {videos.map((v, i) => (
          <figure
            key={v.label}
            data-fig
            data-sp={v.sp}
            className={`m-0 ${v.wrap} ${v.mt}`}
          >
            <div
              data-clip
              className={`relative ${v.ar} w-full overflow-hidden bg-black/5`}
              style={{ aspectRatio: v.ratio }}
            >
              <div data-video className="absolute inset-0 h-full w-full will-change-transform">
                <video
                  ref={(el) => {
                    videoRefs.current[i] = el;
                  }}
                  src={v.src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  aria-label={v.label}
                  className="block h-full w-full object-cover"
                />
              </div>
            </div>

            <figcaption data-meta className="mt-3.5">
              <span className="block font-[didot] text-xl italic text-black/80">
                {v.note}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      <div
        data-close
        className="mt-16 flex flex-col items-start justify-between gap-6 pt-8 sm:mt-20 lg:mt-24 lg:flex-row lg:items-end"
      >
        <h3
          className="m-0 max-w-215 font-[didot] text-black"
          style={{
            fontSize: "clamp(2.4rem, 5.6vw, 6.2rem)",
            lineHeight: 0.96,
            letterSpacing: "-0.02em",
          }}
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-close-line className="block">
              Made slowly,
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-close-line className="block italic text-black/60">
              worn for years.
            </span>
          </span>
        </h3>

        <a
          data-up
          href="#collection"
          className="group inline-flex shrink-0 items-center gap-4 border-b border-black pb-2 text-[11px] uppercase tracking-[0.25em] text-black transition-colors duration-300 hover:border-[#EA1D15] hover:text-[#EA1D15]"
        >
          <span>Enter the collection</span>
          <span className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </a>
      </div>
    </section>
  );
};

export default BrandStory;
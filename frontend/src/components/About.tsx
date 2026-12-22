"use client";
import React, { JSX, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function About(): JSX.Element {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoWrapRef = useRef<HTMLDivElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // 1. Editorial text entrance timeline
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      // Small accent line next to "The Philosophy"
      tl.fromTo(
        ".about-line",
        { scaleX: 0 },
        { scaleX: 1, duration: 0.9, ease: "power3.inOut", transformOrigin: "left center" },
        0,
      )
        .fromTo(
          ".about-eyebrow",
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" },
          0.1,
        )
        // Masked line-by-line heading reveal
        .fromTo(
          ".about-title-line",
          { yPercent: 115, rotate: 2, opacity: 0 },
          {
            yPercent: 0,
            rotate: 0,
            opacity: 1,
            stagger: 0.12,
            duration: 1.05,
            ease: "power4.out",
          },
          0.15,
        )
        // Paragraph & button fade-up
        .fromTo(
          ".about-fade",
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.15,
            duration: 0.85,
            ease: "power3.out",
          },
          0.45,
        );

      // 2. Video curtain reveal on enter
      if (videoWrapRef.current) {
        gsap.fromTo(
          videoWrapRef.current,
          { clipPath: "inset(14% 0% 14% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.35,
            ease: "power4.out",
            scrollTrigger: {
              trigger: videoWrapRef.current,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          },
        );
      }

      // 3. Video subtle parallax & zoom on scrub
      if (videoElRef.current && videoWrapRef.current) {
        gsap.fromTo(
          videoElRef.current,
          { scale: 1.18, yPercent: -6 },
          {
            scale: 1.02,
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: videoWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        );
      }

      // 4. Watermark gentle horizontal drift on scroll
      if (watermarkRef.current) {
        gsap.fromTo(
          watermarkRef.current,
          { xPercent: 8 },
          {
            xPercent: -8,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          },
        );
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-[#ffefef] py-24 md:py-40 px-6 md:px-20 overflow-hidden"
    >
      <div className="max-w-350 mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left Editorial Column */}
        <div className="md:col-span-5 z-10">
          <div className="flex items-center gap-4 mb-6">
            <span className="about-line block h-px w-10 bg-black/40" />
            <h2 className="about-eyebrow text-[10px] uppercase tracking-[0.45em] text-black/60 font-medium">
              The Philosophy
            </h2>
          </div>

          <h3 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-[didot] leading-[0.98] text-black mb-8 tracking-tight">
            <span className="block overflow-hidden">
              <span className="about-title-line block">REDEFINING</span>
            </span>
            <span className="block overflow-hidden">
              <span className="about-title-line block">MODERN</span>
            </span>
            <span className="block overflow-hidden">
              <span className="about-title-line block">ELEGANCE</span>
            </span>
          </h3>

          <p className="about-fade text-sm md:text-[15px] leading-[1.8] text-black/75 max-w-md">
            At ZYRA, we believe that fashion is a language that creates itself in
            the intersection of design and emotion. Our 2026 collection embodies
            the spirit of the contemporary individual—bold, refined, and timeless.
          </p>

          <div className="about-fade mt-12">
            <button className="group relative inline-flex items-center gap-3 overflow-hidden border border-black px-8 py-3.5 transition-colors duration-500">
              <span className="relative z-10 text-[11px] uppercase tracking-[0.22em] text-black group-hover:text-[#FBF3E4] transition-colors duration-500">
                Discover More
              </span>
              <span className="relative z-10 text-sm text-black group-hover:text-[#FBF3E4] group-hover:translate-x-1 transition-all duration-500">
                →
              </span>
              <div className="absolute inset-0 z-0 translate-y-full bg-black transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
            </button>
          </div>
        </div>

        {/* Right Cinematic Video Column */}
        <div className="md:col-span-7 relative">
          {/* Subtle offset border frame */}
          <div className="hidden md:block absolute -inset-3 border border-black/10 pointer-events-none translate-x-2 translate-y-2" />

          <div
            ref={videoWrapRef}
            className="relative w-full aspect-video md:aspect-square lg:aspect-video bg-black/5 overflow-hidden shadow-2xl"
          >
            <video
              ref={videoElRef}
              autoPlay
              muted
              loop
              playsInline
              poster="/about-video-thumbnail.jpg"
              webkit-playsinline="true"
              className="w-full h-full object-cover will-change-transform"
            >
              <source src="/videos/zara-about-video.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>

            <div className="absolute inset-0 bg-black/10 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Moving Background Watermark */}
      <div
        ref={watermarkRef}
        className="absolute -bottom-12 md:-bottom-20 -right-10 opacity-[0.035] select-none pointer-events-none will-change-transform"
      >
        <h1 className="text-[22vw] font-serif whitespace-nowrap leading-none">
          EST. 1975
        </h1>
      </div>
    </section>
  );
}
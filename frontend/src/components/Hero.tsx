"use client";
import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import Image from "next/image";
import Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ImageGroup {
  left: string;
  right: string;
}

interface HeroProps {
  isLoading: boolean;
}

export default function Hero({ isLoading }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textWrapperRef = useRef<HTMLDivElement>(null);

  // First load image (zara3 & zara4)
  const imageGroups: ImageGroup[] = [
    { left: "/zara3.webp", right: "/zara4.webp" },
    { left: "/zara1.webp", right: "/zyramen.webp" },
  ];

  useEffect(() => {
    if (isLoading) return;

    const mm = gsap.matchMedia(containerRef);

    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 768px)",
      },
      (context) => {
        const { motion, desktop } = context.conditions as {
          motion: boolean;
          desktop: boolean;
        };
        if (!motion) return;

        // Smooth scroll (Lenis + GSAP sync)
        const lenis = new Lenis({ lerp: 0.08 });
        lenis.on("scroll", ScrollTrigger.update);
        const raf = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);

                const wrapper = textWrapperRef.current;
        if (wrapper) {
          const solid = wrapper.querySelector("h1");

          // Lenis আগেই smooth করছে, তাই scrub: true (দ্বিগুণ দেরি বন্ধ)
          gsap.fromTo(
            wrapper,
            { y: 90, scale: 1 },
            {
              y: 0,
              scale: 1.15,
              ease: "none",
              force3D: false, // লেখা ঝাপসা না হয়ে স্পষ্ট থাকে
              scrollTrigger: {
                trigger: containerRef.current,
                start: "top top",
                end: "top -80%",
                scrub: true,
              },
            }
          );

          // Letters ek ek kore niche theke uthbe
          if (solid) {
            gsap.from(solid.children, {
              yPercent: 110,
              rotate: 8,
              transformOrigin: "left bottom",
              duration: 1.5,
              ease: "expo.out",
              stagger: 0.1,
              scrollTrigger: {
                trigger: solid,
                start: "top 85%",
                toggleActions: "play none none reverse",
              },
            });
          }
        }

        // Image Animetions
        gsap.utils.toArray<HTMLElement>(".image-box").forEach((box, index) => {
          const img = box.querySelector("img");

          // Curtain reveal
          gsap.fromTo(
            box,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.6,
              delay: index < 2 ? index * 0.15 : 0,
              ease: "expo.inOut",
              clearProps: "clipPath",
              scrollTrigger: {
                trigger: box,
                start: "top 85%",
                toggleActions: "play none none none",
              },
            }
          );

          // Box er bhitore image zoom-out + parallax
          if (img) {
            gsap.fromTo(
              img,
              { scale: 1.45 },
              {
                scale: 1.15,
                duration: 2.2,
                delay: index < 2 ? index * 0.15 : 0,
                ease: "expo.out",
                scrollTrigger: { trigger: box, start: "top 85%" },
              }
            );

            gsap.fromTo(
              img,
              { yPercent: -7 },
              {
                yPercent: 7,
                ease: "none",
                scrollTrigger: {
                  trigger: box,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.6,
                },
              }
            );
          }

          // Desktop e right side image ektu beshi speed e uthbe
          if (desktop && index % 2 === 1) {
            gsap.fromTo(
              box,
              { y: 70 },
              {
                y: -70,
                ease: "none",
                scrollTrigger: {
                  trigger: box.parentElement,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1,
                },
              }
            );
          }
        });

        return () => {
          gsap.ticker.remove(raf);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
        };
      }
    );

    return () => mm.revert();
  }, [isLoading]);

  return (
    <section ref={containerRef} className="hero-content relative w-full bg-[#ffefef]">

            <div
        ref={textWrapperRef}
        className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none"
      >
        <h1
          aria-label="ZYRA"
          className="text-[35vw] font-[didot] leading-none text-black tracking-[-0.05em] flex overflow-hidden select-none"
        >
          <span aria-hidden="true">Z</span>
          <span aria-hidden="true">Y</span>
          <span aria-hidden="true">R</span>
          <span aria-hidden="true">A</span>
        </h1>
      </div>

      {/* Image container */}
      <div className="relative z-0 w-full flex flex-col items-center gap-16 md:gap-24 lg:gap-32 py-20 px-4 md:px-12 lg:px-16">
        {imageGroups.map((group, index) => (
          <div key={index} className="flex flex-col md:flex-row items-start justify-center gap-8 md:gap-16 lg:gap-24 w-full">

            {/* Left side image box */}
            <div className="image-box relative w-full md:w-[46%] lg:w-[45%] xl:w-[45%] aspect-3/4 overflow-hidden shadow-xl">
              <Image
                src={group.left}
                alt="Zara Collection Left"
                fill
                className="object-cover"
                priority={index === 0 && !isLoading}
                loading={index === 0 ? "eager" : "lazy"} 
                fetchPriority={index === 0 ? "high" : "low"}
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 46vw, 45vw"
              />
            </div>

            {/* Write Side image box*/}
            <div className="image-box relative w-full md:w-[46%] lg:w-[45%] xl:w-[45%] aspect-3/4 overflow-hidden shadow-xl md:mt-24 lg:mt-36">
              <Image
                src={group.right}
                alt="Zara Collection Right"
                fill
                className="object-cover"
                priority={index === 0 && !isLoading}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "low"}
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 46vw, 45vw"
              />
            </div>

          </div>
        ))}
      </div>

      <div className="fixed bottom-10 left-10 z-20 hidden md:block">
        <p className="text-[10px] uppercase tracking-[0.3em] font-medium text-black/60">
          New Collection / 2026
        </p>
      </div>
    </section>
  );
}
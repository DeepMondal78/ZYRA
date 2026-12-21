
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

const Lookbook = () => {
  const gridRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = gridRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const floatingImages =
        gsap.utils.toArray<HTMLElement>(
          ".floating-img",
          section
        );

      // HEADING REVEAL
      const heading = section.querySelector(".lookbook-heading");
      const subtitle = section.querySelector(".lookbook-subtitle");

      gsap.fromTo(
        [subtitle, heading],
        {
          y: 70,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          stagger: 0.2,
          duration: 1.4,
          ease: "power4.out",
          scrollTrigger: {
            trigger: section,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // IMAGE ANIMATIONS
      floatingImages.forEach((image, index) => {
        const visual = image.querySelector<HTMLElement>(
          ".image-inner"
        );

        // Initial reveal
        gsap.fromTo(
          image,
          {
            opacity: 0,
            y: 100,
            clipPath: "inset(10% 5% 10% 5%)",
          },
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.5,
            ease: "power3.out",
            scrollTrigger: {
              trigger: image,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          }
        );

        // Smooth image parallax
        gsap.fromTo(
          image,
          {
            y: index % 2 === 0 ? 25 : -25,
          },
          {
            y: index % 2 === 0 ? -25 : 25,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: image,
              start: "top bottom",
              end: "bottom top",
              scrub: 2,
              invalidateOnRefresh: true,
            },
          }
        );

        // Inner image depth movement
        if (visual) {
          gsap.fromTo(
            visual,
            {
              scale: 1.18,
              yPercent: -5,
            },
            {
              scale: 1,
              yPercent: 5,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: image,
                start: "top bottom",
                end: "bottom top",
                scrub: 2,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });

      // QUOTE REVEAL
      const quote = section.querySelector(".lookbook-quote");

      if (quote) {
        gsap.fromTo(
          quote,
          {
            y: 60,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 1.4,
            ease: "power3.out",
            scrollTrigger: {
              trigger: quote,
              start: "top 85%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, section);

    // MOUSE MOVEMENT
    const mouseImages =
      section.querySelectorAll<HTMLElement>(
        ".floating-img"
      );

    const mouseX = gsap.quickTo(
      mouseImages[0],
      "x",
      {
        duration: 1.8,
        ease: "power3.out",
      }
    );

    const mouseY = gsap.quickTo(
      mouseImages[0],
      "y",
      {
        duration: 1.8,
        ease: "power3.out",
      }
    );

    const mouseXValues = Array.from(mouseImages).map((image) =>
      gsap.quickTo(image, "x", {
        duration: 1.8,
        ease: "power3.out",
      })
    );

    const handleMouseMove = (e: MouseEvent) => {
      const rect = section.getBoundingClientRect();

      const x =
        (e.clientX - rect.left) / rect.width - 0.5;

      const y =
        (e.clientY - rect.top) / rect.height - 0.5;

      mouseImages.forEach((image, index) => {
        mouseXValues[index](x * (10 + index * 3));

        gsap.to(image, {
          duration: 1.8,
          ease: "power3.out",
          overwrite: "auto",
        });
      });
    };

    const handleMouseLeave = () => {
      mouseImages.forEach((image) => {
        gsap.to(image, {
          x: 0,
          duration: 1.8,
          ease: "power3.out",
          overwrite: "auto",
        });
      });
    };

    section.addEventListener("mousemove", handleMouseMove);
    section.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      section.removeEventListener("mousemove", handleMouseMove);
      section.removeEventListener("mouseleave", handleMouseLeave);
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={gridRef}
      className="relative min-h-screen bg-[#080808] py-32 px-6 overflow-hidden"
    >
      <div className="text-center mb-24">
        <h3 className="lookbook-subtitle text-zinc-500 uppercase tracking-[0.4em] text-xs mb-4 font-mono">
          Archive 2026
        </h3>

        <h2 className="lookbook-heading text-6xl md:text-8xl font-[didot] text-white uppercase italic">
          AESTHETIC JOURNEY
        </h2>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-12 gap-4 relative">

        {/* IMAGE 01 */}
        <div className="col-span-12 md:col-span-6 aspect-4/5 relative floating-img overflow-hidden rounded-sm">
          <div className="image-inner absolute inset-0 will-change-transform">
            <Image
              src="/zara9.webp"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover grayscale hover:grayscale-0 transition-all duration-1000"
              alt="l1"
            />
          </div>
        </div>

        {/* IMAGE 02 */}
        <div className="col-span-6 md:col-span-3 aspect-3/4 relative mt-20 floating-img overflow-hidden rounded-sm">
          <div className="image-inner absolute inset-0 will-change-transform">
            <Image
              src="/zara8.webp"
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover"
              alt="l2"
            />
          </div>
        </div>

        {/* IMAGE 03 */}
        <div className="col-span-6 md:col-span-3 aspect-3/4 relative mt-40 floating-img overflow-hidden rounded-sm">
          <div className="image-inner absolute inset-0 will-change-transform">
            <Image
              src="/zara7.webp"
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover grayscale hover:grayscale-0 transition-all duration-1000"
              alt="l3"
            />
          </div>
        </div>

        {/* QUOTE */}
        <div className="col-span-12 md:col-span-4 mt-12 md:mt-0">
          <p className="lookbook-quote text-zinc-400 font-serif italic text-2xl leading-relaxed">
            Fashion is not just about clothes, it&apos;s about the story you tell without speaking.
          </p>
        </div>

        {/* IMAGE 04 */}
        <div className="col-span-12 md:col-span-5 aspect-video relative mt-12 floating-img overflow-hidden rounded-sm">
          <div className="image-inner absolute inset-0 will-change-transform">
            <Image
              src="/zara6.webp"
              fill
              sizes="(max-width: 768px) 100vw, 42vw"
              className="object-cover brightness-75"
              alt="l4"
            />
          </div>
        </div>

      </div>
    </section>
  );
};

export default Lookbook;

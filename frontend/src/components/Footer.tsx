"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const Footer = () => {
    const containerRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const ctx = gsap.context(() => {
            gsap.fromTo(
                ".footer-content",
                { y: -60, opacity: 0.25 },
                {
                    y: 0,
                    opacity: 1,
                    ease: "none",
                    scrollTrigger: {
                        trigger: container,
                        start: "top bottom",
                        end: "top 35%",
                        scrub: true,
                    },
                }
            );

            gsap.fromTo(
                "[data-f-lead]",
                { y: 36, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.85,
                    stagger: 0.14,
                    ease: "power3.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: container,
                        start: "top 78%",
                        once: true,
                    },
                }
            );

            gsap.fromTo(
                "[data-f-cta]",
                { scale: 0.88, opacity: 0 },
                {
                    scale: 1,
                    opacity: 1,
                    duration: 0.8,
                    ease: "power3.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: container,
                        start: "top 75%",
                        once: true,
                    },
                }
            );

            gsap.fromTo(
                "[data-f-link]",
                { y: 22, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.65,
                    stagger: { amount: 0.35, from: "start" },
                    ease: "power2.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: "[data-f-grid]",
                        start: "top 86%",
                        once: true,
                    },
                }
            );

            gsap.fromTo(
                "[data-f-mark]",
                { yPercent: 45, opacity: 0.1 },
                {
                    yPercent: 0,
                    opacity: 1,
                    duration: 1.05,
                    ease: "power4.out",
                    clearProps: "transform",
                    scrollTrigger: {
                        trigger: "[data-f-mark]",
                        start: "top 95%",
                        once: true,
                    },
                }
            );
        }, container);

        const refresh = () => ScrollTrigger.refresh();
        const timer = window.setTimeout(refresh, 200);
        document.fonts?.ready.then(refresh);

        return () => {
            window.clearTimeout(timer);
            ctx.revert();
        };
    }, []);

    return (
        <footer
            ref={containerRef}
            className="relative bg-white text-black min-h-screen flex flex-col justify-between overflow-hidden"
        >

            <div className="footer-content w-full px-6 md:px-12 pt-24 pb-12 flex flex-col justify-between h-full grow">

                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
                    <div className="max-w-2xl">
                        <h4
                            data-f-lead
                            className="text-sm uppercase tracking-widest text-zinc-500 mb-6 font-mono"
                        >
                            Have a project in mind?
                        </h4>
                        <h2
                            data-f-lead
                            className="text-[12vw] md:text-[8vw] font-[didot] leading-[0.9] uppercase pointer-events-none"
                        >
                            Defining&apos;s <br /> Modern <span className="text-zinc-400">Elegance</span>
                        </h2>
                    </div>

                    <button
                        data-f-cta
                        className="group relative flex items-center justify-center w-32 h-32 md:w-48 md:h-48 rounded-full border border-black/30 overflow-hidden bg-transparent transition-all duration-500 active:scale-95 touch-manipulation outline-none"
                    >
                        <span className="z-10 text-sm uppercase tracking-[0.2em] flex items-center gap-1 font-semibold text-black group-hover:text-white transition-colors duration-500 ease-out pointer-events-none">
                            Connect
                            <ArrowUpRight
                                size={18}
                                className="transform transition-transform duration-500 ease-out group-hover:translate-x-5 group-hover:-translate-y-5 fixed-icon"
                            />
                            
                        </span>

                        <div className="absolute inset-0 bg-black translate-y-[101%] group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] z-0" />
                    </button>
                </div>

                <div data-f-grid className="grid grid-cols-2 md:grid-cols-4 gap-12 mt-20">
                    <div className="flex flex-col gap-4">
                        <span data-f-link className="text-xs uppercase text-zinc-400 font-bold">Socials</span>
                        {['Instagram', 'LinkedIn', 'Twitter', 'Github'].map((link) => (
                            <a key={link} data-f-link href="#" className="text-lg hover:italic transition-all w-fit">{link}</a>
                        ))}
                    </div>
                    <div className="flex flex-col gap-4">
                        <span data-f-link className="text-xs uppercase text-zinc-400 font-bold">Menu</span>
                        {['Home', 'Collections', 'About', 'Contact'].map((item) => (
                            <a key={item} data-f-link href="#" className="text-lg hover:italic transition-all w-fit">{item}</a>
                        ))}
                    </div>
                    <div className="col-span-2 flex flex-col justify-end md:items-end">
                        <p data-f-link className="text-sm font-mono text-zinc-500 text-left md:text-right">
                            © 2026 ZYRA EDITIONS.<br />
                            ZYRA — ESSENTIALS FOR THE MODERN INDIVIDUAL.
                        </p>
                    </div>
                </div>

                <div className="mt-20 border-t border-black/10 pt-10 overflow-hidden">
                    <h1
                        data-f-mark
                        className="text-[32vw] font-[didot] leading-none text-black text-center -mb-[5vw] select-none"
                    >
                        ZYRA
                    </h1>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
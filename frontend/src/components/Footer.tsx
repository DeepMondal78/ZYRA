"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";

const HEADING = [["Defining's"], ["Modern", "Elegance"]];
const MARK = "ZYRA".split("");

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const Footer = () => {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const q = <T extends HTMLElement = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s));
    const cleanups: Array<() => void> = [];

    /* ============================================================
       scroll-এর হিসাব ScrollTrigger-এ নয়, element-এর আসল জায়গা দেখে,
       তাই উপরের section-এর pin বা spacing যাই হোক, ঠিক সময়েই চলে।
       ============================================================ */
    const content = q("[data-f-content]")[0];
    const hchars = q("[data-hc]");
    const ctaWrap = q("[data-f-ctawrap]")[0];
    const heading = q("[data-f-heading]")[0];
    const mark = q("[data-f-mark]")[0];
    const mchars = q("[data-mc]");
    const letters = q("[data-f-lt]");

    /* scroll-এ চলা জিনিস */
    const scrollStuff = () => {
      const vh = window.innerHeight;
      const top = root.getBoundingClientRect().top;

      /* পুরো footer নিচ থেকে একটু নেমে এসে বসে */
      const pc = clamp01((vh - top) / (vh * 0.65));
      content.style.transform = `translate3d(0,${(1 - pc) * -60}px,0)`;
      content.style.opacity = String(0.25 + 0.75 * pc);

      /* বড় লেখা: অক্ষর ধরে মাস্ক থেকে ওঠে */
      const hr = heading.getBoundingClientRect();
      const ph = clamp01((vh * 0.95 - hr.top) / (vh * 0.4));
      hchars.forEach((c, i) => {
        const t = easeOut(clamp01(ph * 1.5 - (i / hchars.length) * 0.5));
        c.style.transform = `translate3d(0,${(1 - t) * 115}%,0)`;
      });

      /* গোল বোতাম ঘুরতে ঘুরতে বড় হয়ে বসে */
      const cr = ctaWrap.getBoundingClientRect();
      const pb = easeOut(clamp01((vh * 0.98 - cr.top) / (vh * 0.4)));
      ctaWrap.style.transform = `scale(${0.6 + 0.4 * pb}) rotate(${(1 - pb) * -70}deg)`;
      ctaWrap.style.opacity = String(pb);

      /* ZYRA-র অক্ষর একটা একটা করে নিচ থেকে ওঠে */
      const mr = mark.getBoundingClientRect();
      const pm = clamp01((vh * 0.98 - mr.top) / (vh * 0.5));
      mchars.forEach((c, i) => {
        const t = easeOut(clamp01(pm * 1.7 - i * 0.22));
        c.style.transform = `translate3d(0,${(1 - t) * 105}%,0)`;
      });
    };

    /* ---------- বড় ZYRA: mouse যে অক্ষরের উপর, সেটা চওড়া হয়, বাকিরা চেপে যায় ---------- */
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const n = letters.length;
    const nat = { w: new Array(n).fill(0), l: new Array(n).fill(0) };
    const boost = new Array(n).fill(0);
    const disp = { c: new Array(n).fill(0), w: new Array(n).fill(0) }; // এখন যেখানে দেখা যাচ্ছে
    let mx: number | null = null;
    let idle = true;

    const measure = () => {
      letters.forEach((l) => (l.style.transform = ""));
      const r0 = letters[0].getBoundingClientRect().left;
      letters.forEach((l, i) => {
        const r = l.getBoundingClientRect();
        nat.w[i] = r.width;
        nat.l[i] = r.left - r0;
      });
      idle = false;
    };

    const stretch = () => {
      if (!fine || !nat.w[0]) return;
      const BOOST = 1.25;
      let moving = false;

      for (let i = 0; i < n; i++) {
        const target =
          mx === null ? 0 : BOOST * Math.exp(-Math.pow((mx - disp.c[i]) / (disp.w[i] * 0.55), 2));
        boost[i] += (target - boost[i]) * 0.11;
        if (Math.abs(target - boost[i]) > 0.002) moving = true;
      }
      if (!moving && mx === null) {
        if (!idle) {
          letters.forEach((l) => (l.style.transform = ""));
          idle = true;
        }
        return;
      }
      idle = false;

      /* মোট চওড়া একই থাকে: একটা বাড়লে বাকিরা চেপে যায় */
      let sumNat = 0;
      let sumNew = 0;
      for (let i = 0; i < n; i++) {
        sumNat += nat.w[i];
        sumNew += nat.w[i] * (1 + boost[i]);
      }
      const norm = sumNat / sumNew;

      let left = 0;
      for (let i = 0; i < n; i++) {
        const s = (1 + boost[i]) * norm;
        const w = nat.w[i] * s;
        letters[i].style.transform = `translate3d(${left - nat.l[i]}px,0,0) scaleX(${s})`;
        disp.c[i] = left + w / 2;
        disp.w[i] = w;
        left += w;
      }
    };

    measure();
    letters.forEach((_, i) => {
      disp.c[i] = nat.l[i] + nat.w[i] / 2;
      disp.w[i] = nat.w[i];
    });

    const onMove = (e: PointerEvent) => {
      mx = e.clientX - letters[0].getBoundingClientRect().left;
    };
    const onLeave = () => {
      mx = null;
    };
    if (fine) {
      mark.addEventListener("pointermove", onMove, { passive: true });
      mark.addEventListener("pointerleave", onLeave);
    }
    const onResize = () => {
      measure();
      letters.forEach((_, i) => {
        disp.c[i] = nat.l[i] + nat.w[i] / 2;
        disp.w[i] = nat.w[i];
      });
    };
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);

    let lastY = -1;
    let lastH = -1;
    const tick = () => {
      stretch();
      if (window.scrollY === lastY && window.innerHeight === lastH) return;
      lastY = window.scrollY;
      lastH = window.innerHeight;
      scrollStuff();
    };
    gsap.ticker.add(tick);
    scrollStuff();

    /* ---------- বোতাম mouse-কে চুম্বকের মতো টানে ---------- */
    const btn = q("[data-f-cta]")[0];
    if (fine && btn) {
      const bx = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3" });
      const by = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3" });
      const pull = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        if (Math.hypot(dx, dy) < r.width * 0.9) {
          bx(dx * 0.3);
          by(dy * 0.3);
        } else {
          bx(0);
          by(0);
        }
      };
      window.addEventListener("pointermove", pull, { passive: true });
      cleanups.push(() => window.removeEventListener("pointermove", pull));
    }

    /* ---------- section-এ ঢুকলে একবার: লেবেল, লিংক, রেখা ---------- */
    const lead = q("[data-f-lead]");
    const links = q("[data-f-link]");
    const rule = q("[data-f-rule]")[0];
    gsap.set(lead, { opacity: 0, y: 24 });
    gsap.set(links, { opacity: 0, y: 22 });
    gsap.set(rule, { scaleX: 0, transformOrigin: "left center" });

    const plays = new Map<Element, () => void>();
    plays.set(lead[0], () => gsap.to(lead, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 }));
    plays.set(q("[data-f-grid]")[0], () =>
      gsap.to(links, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: { amount: 0.4 } }),
    );
    plays.set(rule, () => gsap.to(rule, { scaleX: 1, duration: 1.4, ease: "power3.inOut" }));

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          plays.get(en.target)?.();
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    plays.forEach((_, el) => io.observe(el));

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      mark.removeEventListener("pointermove", onMove);
      mark.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      cleanups.forEach((fn) => fn());
      gsap.killTweensOf([btn, ...lead, ...links, rule]);
      letters.forEach((l) => (l.style.transform = ""));
    };
  }, []);

  return (
    <footer
      ref={containerRef}
      className="relative bg-white text-black min-h-screen flex flex-col justify-between overflow-hidden"
    >
      <div
        data-f-content
        className="w-full px-6 md:px-12 pt-24 pb-12 flex flex-col justify-between h-full grow will-change-transform"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
          <div className="max-w-2xl">
            <h4 data-f-lead className="text-sm uppercase tracking-widest text-zinc-500 mb-6 font-mono">
              Have a project in mind?
            </h4>
            <h2
              data-f-heading
              aria-label="Defining's Modern Elegance"
              className="text-[12vw] md:text-[8vw] font-[didot] leading-[0.9] uppercase pointer-events-none"
            >
              {HEADING.map((line, li) => (
                <span key={li} aria-hidden="true" className="block">
                  {line.map((word, wi) => (
                    <span
                      key={wi}
                      className={`inline-block whitespace-nowrap ${wi ? "ml-[0.25em]" : ""} ${
                        word === "Elegance" ? "text-zinc-400" : ""
                      }`}
                    >
                      {word.split("").map((ch, ci) => (
                        <span key={ci} className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
                          <span data-hc className="inline-block will-change-transform">
                            {ch}
                          </span>
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              ))}
            </h2>
          </div>

          <div data-f-ctawrap className="will-change-transform">
            <button
              data-f-cta
              className="group relative flex items-center justify-center w-32 h-32 md:w-48 md:h-48 rounded-full border border-black/30 overflow-hidden bg-transparent transition-[scale] duration-500 active:scale-95 touch-manipulation outline-none"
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
        </div>

        <div data-f-grid className="grid grid-cols-2 md:grid-cols-4 gap-12 mt-20">
          <div className="flex flex-col gap-4">
            <span data-f-link className="text-xs uppercase text-zinc-400 font-bold">
              Socials
            </span>
            {["Instagram", "LinkedIn", "Twitter", "Github"].map((link) => (
              <a key={link} data-f-link href="#" className="text-lg hover:italic transition-all w-fit">
                {link}
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-4">
            <span data-f-link className="text-xs uppercase text-zinc-400 font-bold">
              Menu
            </span>
            {["Home", "Collections", "About", "Contact"].map((item) => (
              <a key={item} data-f-link href="#" className="text-lg hover:italic transition-all w-fit">
                {item}
              </a>
            ))}
          </div>
          <div className="col-span-2 flex flex-col justify-end md:items-end">
            <p data-f-link className="text-sm font-mono text-zinc-500 text-left md:text-right">
              © 2026 ZYRA EDITIONS.
              <br />
              ZYRA — ESSENTIALS FOR THE MODERN INDIVIDUAL.
            </p>
          </div>
        </div>

        <div className="mt-20 pt-10 overflow-hidden">
          <div data-f-rule className="mb-10 h-px w-full bg-black/15" />
          <h1
            data-f-mark
            aria-label="ZYRA"
            className="flex justify-center text-[32vw] font-[didot] leading-none text-black -mb-[5vw] select-none"
          >
            {MARK.map((c, i) => (
              <span
                key={i}
                data-f-lt
                aria-hidden="true"
                className="inline-block cursor-default will-change-transform"
                style={{ transformOrigin: "0% 50%" }}
              >
                <span className="block overflow-hidden pb-[0.05em]">
                  <span data-mc className="block will-change-transform">
                    {c}
                  </span>
                </span>
              </span>
            ))}
          </h1>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
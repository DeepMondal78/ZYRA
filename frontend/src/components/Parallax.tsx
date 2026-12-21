"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

type Chapter = {
  word: string;
  sub: string;
  big: string; // ছবি (video না থাকলে এটাই দেখায়, থাকলে poster)
  video?: string; // edit: public/ ফোল্ডারের .mp4, না চাইলে লাইনটা মুছে দাও
  sides: [string, string];
};

/* edit: শব্দ (৬ অক্ষরের মধ্যে রাখো), লাইন, ছবি আর video */
const chapters: Chapter[] = [
  {
    word: "TAILOR",
    sub: "Cut clean, made to last",
    big: "/zara14.webp",
    video: "/videos/zara-about-video.mp4",
    sides: ["/zara15.webp", "/zara16.webp"],
  },
  {
    word: "LINEN",
    sub: "Light for the warm days",
    big: "/zara12.webp",
    video: "/videos/zara-about-video.mp4",
    sides: ["/zara13.webp", "/zara17.webp"],
  },
  {
    word: "NOIR",
    sub: "The evening, after dark",
    big: "/zara11.webp",
    video: "/videos/zara-about-video.mp4",
    sides: ["/zara18.webp", "/zara19.webp"],
  },
];

const N = chapters.length;
const PERIOD = 3.6; // প্রতি chapter-এর সময় (timeline unit)
const pad = (n: number) => String(n).padStart(2, "0");

const Paralax = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const num = numRef.current;
    const bar = barRef.current;
    if (!root || !stage || !num || !bar) return;

    const chs = gsap.utils.toArray<HTMLElement>("[data-ch]", stage);
    const mm = gsap.matchMedia();

    mm.add(
      {
        wide: "(min-width: 768px)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { wide, reduce } = context.conditions as {
          wide: boolean;
          reduce: boolean;
        };

        /* animation কমানো থাকলে: শুধু প্রথম chapter স্থির (video চলে না, ছবি দেখায়) */
        if (reduce) {
          gsap.set(stage, { visibility: "visible" });
          chs.forEach((ch, i) => {
            if (i > 0) gsap.set(ch, { display: "none" });
          });
          return;
        }

        const full = "inset(0% 0% 0% 0%)";
        const line = wide ? "inset(50% 35% 50% 35%)" : "inset(50% 17% 50% 17%)";
        const win = wide ? "inset(20% 35% 20% 35%)" : "inset(27% 17% 27% 17%)";

        gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
        const setBar = gsap.quickSetter(bar, "scaleX") as (v: number) => void;

        let cur = 0;

        /* ---- video: শুধু যে chapter চলছে তার কাছাকাছি, আর section দেখা গেলে ---- */
        let time = 0;
        let inView = false;
        const playing: boolean[] = [];
        const sync = () => {
          chapters.forEach((_, i) => {
            const v = videoRefs.current[i];
            if (!v) return;
            const on =
              inView &&
              time >= i * PERIOD - 0.4 &&
              (i === N - 1 || time <= (i + 1) * PERIOD + 0.4);
            if (on === playing[i]) return;
            playing[i] = on;
            if (on) v.play().catch(() => {});
            else v.pause();
          });
        };
        const io = new IntersectionObserver(([e]) => {
          inView = e.isIntersecting;
          sync();
        });
        io.observe(root);

        /* ---- pin হওয়ার আগেই প্রথম শব্দ উঠে আসে, তাই ফাঁকা screen দেখা যায় না ---- */
        const firstChars = chs[0].querySelectorAll("[data-c]");
        gsap.set(firstChars, { transformOrigin: "0% 100%" });
        gsap.fromTo(
          firstChars,
          { yPercent: 118, rotate: 7 },
          {
            yPercent: 0,
            rotate: 0,
            ease: "power3.out",
            stagger: 0.06,
            scrollTrigger: {
              trigger: root,
              start: "top 85%",
              end: "top top",
              scrub: 0.6,
              refreshPriority: -2,
              invalidateOnRefresh: true,
            },
          },
        );

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${window.innerHeight * 6}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: -2,
            onUpdate: (self) => {
              setBar(self.progress);
              time = self.progress * tl.duration();
              sync();

              /* কোন chapter চলছে, counter সেই অনুযায়ী */
              const idx = Math.min(
                N - 1,
                Math.floor((time + 0.6) / PERIOD),
              );
              if (idx !== cur) {
                cur = idx;
                num.textContent = pad(idx + 1);
                gsap.fromTo(
                  num,
                  { yPercent: 100 },
                  { yPercent: 0, duration: 0.5, ease: "power3.out" },
                );
              }
            },
          },
        });

        chs.forEach((ch, i) => {
          const T = i * PERIOD;
          const last = i === N - 1;
          const chars = ch.querySelectorAll("[data-c]");
          const wrap = ch.querySelector("[data-wrap]");
          const img = ch.querySelector("[data-img]");
          const sides = ch.querySelectorAll("[data-side]");
          const cap = ch.querySelector("[data-cap]");

          gsap.set(chars, { transformOrigin: "0% 100%" });

          /* 1) শব্দ অক্ষর ধরে উঠে আসে (প্রথমটা pin-এর আগেই এসে গেছে) */
          if (i > 0) {
            tl.fromTo(
              chars,
              { yPercent: 118, rotate: 7 },
              {
                yPercent: 0,
                rotate: 0,
                ease: "power3.out",
                duration: 0.9,
                stagger: 0.06,
              },
              T,
            );
          }

          /* 2) সরু রেখা থেকে portrait জানালা খোলে */
          tl.fromTo(
            wrap,
            { clipPath: line },
            { clipPath: win, ease: "power3.out", duration: 0.8 },
            T + 0.25,
          );
          tl.fromTo(
            img,
            { scale: 1.5 },
            { scale: 1, ease: "power2.out", duration: 2.2 },
            T + 0.25,
          );

          /* 3) জানালা বড় হয়ে পুরো screen ভরে */
          tl.fromTo(
            wrap,
            { clipPath: win },
            {
              clipPath: full,
              ease: "power3.inOut",
              duration: 1.3,
              immediateRender: false,
            },
            T + 1.2,
          );

          /* পাশের ছোট ছবি */
          sides.forEach((s, k) => {
            const dir = k % 2 ? 1 : -1;
            tl.fromTo(
              s,
              { opacity: 0, y: 70 },
              { opacity: 1, y: 0, ease: "power3.out", duration: 0.9 },
              T + 0.5 + k * 0.1,
            );
            tl.fromTo(
              s,
              { yPercent: 6 * dir },
              {
                yPercent: -6 * dir,
                ease: "none",
                duration: 1.6,
                immediateRender: false,
              },
              T + 0.5,
            );
            tl.fromTo(
              s,
              { opacity: 1 },
              { opacity: 0, duration: 0.4, immediateRender: false },
              T + 1.5,
            );
          });

          /* chapter-এর নাম */
          tl.fromTo(
            cap,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, ease: "power3.out", duration: 0.6 },
            T + 0.7,
          );

          if (!last) {
            /* 4) শব্দ উপরে বেরিয়ে যায় */
            tl.fromTo(
              chars,
              { yPercent: 0, rotate: 0 },
              {
                yPercent: -118,
                rotate: -7,
                ease: "power3.in",
                duration: 0.7,
                stagger: 0.04,
                immediateRender: false,
              },
              T + 2.7,
            );
            tl.fromTo(
              cap,
              { opacity: 1, y: 0 },
              { opacity: 0, y: -20, duration: 0.4, immediateRender: false },
              T + 2.9,
            );
          }
        });

        /* শেষে একটু থামা */
        tl.to({}, { duration: 0.8 }, (N - 1) * PERIOD + 3.2);

        return () => {
          io.disconnect();
          videoRefs.current.forEach((v) => v?.pause());
          gsap.set(bar, { clearProps: "transform" });
          num.textContent = pad(1);
        };
      },
    );

    /* stage দেখানো (শুরুর অবস্থা বসার পরে, যাতে কিছু ঝলকে না ওঠে) */
    gsap.set(stage, { visibility: "visible" });

    /* উপরের section-এর pin আর ছবি/font লোডের পর জায়গা আবার হিসাব */
    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 400);
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative isolate h-[100svh] w-full overflow-hidden bg-[#FBF3E4] text-white"
    >
      <div
        ref={stageRef}
        className="absolute inset-0"
        style={{ visibility: "hidden" }}
      >
        {chapters.map((c, i) => (
          <div key={c.word} data-ch className="absolute inset-0">
            {/* বড় ছবি বা video (clip-path দিয়ে জানালা থেকে পুরো screen) */}
            <div data-wrap className="absolute inset-0 overflow-hidden">
              <div data-img className="absolute inset-0 will-change-transform">
                {c.video ? (
                  <video
                    ref={(el) => {
                      videoRefs.current[i] = el;
                    }}
                    src={c.video}
                    poster={c.big}
                    muted
                    loop
                    playsInline
                    preload="auto"
                    aria-label={`${c.word} lookbook`}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={c.big}
                    alt={`${c.word} lookbook`}
                    fill
                    sizes="100vw"
                    loading="eager"
                    className="object-cover"
                  />
                )}
              </div>
            </div>

            {/* পাশের ছোট দুটো ছবি */}
            <div
              data-side
              className="absolute left-[4%] top-[14%] aspect-3/4 w-[26vw] overflow-hidden md:w-[14vw]"
            >
              <Image
                src={c.sides[0]}
                alt=""
                fill
                sizes="(max-width: 768px) 26vw, 14vw"
                className="object-cover"
              />
            </div>
            <div
              data-side
              className="absolute bottom-[14%] right-[4%] aspect-3/4 w-[26vw] overflow-hidden md:w-[14vw]"
            >
              <Image
                src={c.sides[1]}
                alt=""
                fill
                sizes="(max-width: 768px) 26vw, 14vw"
                className="object-cover"
              />
            </div>

            {/* বিশাল শব্দ (ছবির উপর উল্টো রঙে) */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center mix-blend-difference">
              <h2
                aria-label={c.word}
                className="m-0 flex font-[didot] text-white"
                style={{
                  fontSize: "clamp(4.2rem, 19vw, 21rem)",
                  lineHeight: 0.85,
                  letterSpacing: "-0.02em",
                }}
              >
                {c.word.split("").map((ch, k) => (
                  <span
                    key={k}
                    aria-hidden="true"
                    className="inline-block overflow-hidden py-[0.06em]"
                  >
                    <span data-c className="inline-block">
                      {ch}
                    </span>
                  </span>
                ))}
              </h2>
            </div>

            {/* chapter-এর নাম (উপরের ডানে) */}
            <div
              data-cap
              className="pointer-events-none absolute right-[4%] top-[14%] text-right mix-blend-difference"
            >
              <p className="m-0 font-mono text-[10px] uppercase tracking-[0.25em]">
                Chapter {pad(i + 1)}
              </p>
              <p className="m-0 mt-2 font-[didot] text-[clamp(1.1rem,2vw,1.8rem)] italic leading-tight">
                {c.sub}
              </p>
            </div>
          </div>
        ))}

        {/* নিচের counter আর progress */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-[4%] pb-6 mix-blend-difference">
          <div className="flex items-baseline gap-2">
            <span className="inline-block overflow-hidden font-[didot] text-[clamp(1.6rem,3vw,2.6rem)] leading-none">
              <span ref={numRef} className="block py-[0.08em]">
                01
              </span>
            </span>
            <span className="font-mono text-[10px] tracking-[0.25em] opacity-60">
              / {pad(N)}
            </span>
          </div>

          <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] opacity-60 sm:block">
            Scroll
          </span>

          <div className="h-px w-[28vw] max-w-[360px] bg-white/30">
            <div ref={barRef} className="h-px w-full bg-white" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Paralax;
"use client";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import Search from "../components/Search";
import { PiShoppingBagLight } from "react-icons/pi";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCart } from "../context/CartContext";
import Help from "../components/Help";

interface SplitTextProps {
  children: string;
}

const SplitText = ({ children }: SplitTextProps) => {
  return (
    <span className="relative overflow-hidden inline-block group cursor-pointer">
      <span className="flex">
        {children.split("").map((char, i) => (
          <span
            key={i}
            className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-full"
            style={{ transitionDelay: `${i * 0.02}s` }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>

      <span className="absolute top-0 left-0 flex">
        {children.split("").map((char, i) => (
          <span
            key={i}
            className="inline-block translate-y-full transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0 italic"
            style={{ transitionDelay: `${i * 0.02}s` }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
    </span>
  );
};

const hideMenuText = (m: HTMLElement) => {
  gsap.set(m.querySelectorAll("[data-zc]"), { yPercent: 115 });
  gsap.set(m.querySelectorAll("[data-photo]"), {
    opacity: 0,
    y: 60,
    scale: 0.92,
  });
  gsap.set(m.querySelectorAll("[data-col]"), { opacity: 0, y: 28 });
  gsap.set(m.querySelectorAll("[data-li]"), { opacity: 0, y: 18 });
  gsap.set(m.querySelectorAll("[data-big]"), {
    yPercent: 115,
    skewY: 6,
    transformOrigin: "0% 100%",
  });
};

export default function Navbar() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [currentImg, setCurrentImg] = useState<number>(0);
  const [showHelp, setShowHelp] = useState<boolean>(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shownImg = useRef(0);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const resetRef = useRef<gsap.core.Tween | null>(null);
  const router = useRouter();

  const {
    cartCount,
    setIsCartOpen,
    isAuthenticated,
    setIsAuthenticated,
    setIsLoginOpen,
    clearCart,
  } = useCart();

  const images: string[] = [
    "/zara19.webp",
    "/zara12.webp",
    "/zara14.webp",
    "/zara15.webp",
    "/zara16.webp",
  ];

  const handleLogout = () => {
    localStorage.removeItem("zyra_token");
    localStorage.removeItem("zyra_user");
    setIsAuthenticated(false);
    clearCart();
    setIsOpen(false);
  };

  useLayoutEffect(() => {
    imgRefs.current.forEach((el, i) => {
      if (!el) return;
      gsap.set(el, {
        clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
        zIndex: i === 0 ? 2 : 1,
      });
    });
    if (menuRef.current) hideMenuText(menuRef.current);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isOpen) {
      interval = setInterval(() => {
        setCurrentImg((prev) => (prev + 1) % images.length);
      }, 1800);
    }
    return () => clearInterval(interval);
  }, [isOpen, images.length]);

  useEffect(() => {
    const from = shownImg.current;
    if (from === currentImg) return;
    shownImg.current = currentImg;

    const next = imgRefs.current[currentImg];
    const prev = imgRefs.current[from];
    if (!next || !prev) return;
    const nextIn = next.firstElementChild as HTMLElement;
    const prevIn = prev.firstElementChild as HTMLElement;

    gsap.killTweensOf([next, prev, nextIn, prevIn]);
    gsap.set(next, { zIndex: 3, clipPath: "inset(100% 0% 0% 0%)" });
    gsap.set(prev, { zIndex: 2 });
    gsap.set(nextIn, { scale: 1.45, yPercent: 12 });

    gsap
      .timeline({
        onComplete: () => {
          gsap.set(prev, { zIndex: 1, clipPath: "inset(100% 0% 0% 0%)" });
          gsap.set(prevIn, { yPercent: 0, scale: 1 });
          gsap.set(next, { zIndex: 2 });
        },
      })
      .to(
        next,
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power4.inOut" },
        0,
      )
      .to(
        nextIn,
        { scale: 1, yPercent: 0, duration: 1.4, ease: "power3.out" },
        0,
      )
      .to(
        prevIn,
        { yPercent: -18, scale: 1.1, duration: 1, ease: "power4.inOut" },
        0,
      );
  }, [currentImg]);

  useEffect(() => {
    const scrollBarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    const m = menuRef.current;

    if (isOpen) {
      document.body.style.overflow = "hidden";
    }

    tlRef.current?.kill();

    if (isOpen) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
      resetRef.current?.kill();
      if (!m) return;

      const q = (s: string) => m.querySelectorAll(s);
      tlRef.current = gsap
        .timeline({ delay: 0.5 })
        .to(
          q("[data-photo]"),
          { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: "power4.out" },
          0,
        )
        .to(
          q("[data-zc]"),
          { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.07 },
          0.15,
        )
        .to(
          q("[data-big]"),
          {
            yPercent: 0,
            skewY: 0,
            duration: 1.1,
            ease: "power4.out",
            stagger: 0.09,
          },
          0.2,
        )
        .to(
          q("[data-col]"),
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.1 },
          0.3,
        )
        .to(
          q("[data-li]"),
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.06,
          },
          0.4,
        );
    } else {
      document.body.style.overflow = "auto";
      document.body.style.paddingRight = "0px";
      if (!m) return;

      const q = (s: string) => m.querySelectorAll(s);
      tlRef.current = gsap
        .timeline()
        .to(
          q("[data-big]"),
          { yPercent: -115, duration: 0.5, ease: "power3.in", stagger: 0.04 },
          0,
        )
        .to(
          q("[data-photo], [data-col], [data-li]"),
          { opacity: 0, duration: 0.4 },
          0,
        )
        .to(
          q("[data-zc]"),
          { yPercent: -115, duration: 0.45, ease: "power3.in", stagger: 0.03 },
          0,
        );
      resetRef.current = gsap.delayedCall(1.1, () => hideMenuText(m));
    }
  }, [isOpen]);

  return (
    <header className="fixed top-0 w-full z-10000 p-8">
      <nav className="flex justify-between items-start">
        <div className="text-3xl font-[didot] text-black tracking-tighter select-none z-110">
          ZYRA
        </div>

        <div className="flex flex-col items-end gap-4 z-110">
          <div className="flex items-center gap-8">
            <button
              onClick={() => setIsSearchOpen(true)}
              className={`text-black transition-opacity duration-300 ${isOpen ? "opacity-0 pointer-events-none" : "opacity-100"}`}
            >
              <span className="text-[10px] uppercase tracking-widest border-b border-black">
                Search
              </span>
            </button>

            <div
              className="group cursor-pointer space-y-2"
              onClick={() => setIsOpen(!isOpen)}
            >
              <div
                className={`h-px bg-black transition-all duration-500 ${isOpen ? "w-8 rotate-45 translate-y-1.25" : "w-8"}`}
              />
              <div
                className={`h-px bg-black transition-all duration-500 ${isOpen ? "w-8 -rotate-45 -translate-y-1.25" : "w-5 ml-auto group-hover:w-8"}`}
              />
            </div>
          </div>

          <div
            className={`flex flex-col items-end gap-3 text-black text-[10px] uppercase tracking-widest transition-all duration-700 ${isOpen ? "opacity-100 translate-y-0" : "opacity-0 pointer-events-none -translate-y-2"}`}
          >
            <button
              onClick={() => {
                setIsOpen(false);
                setIsCartOpen(true);
              }}
              className="flex items-center gap-1 hover:opacity-70 transition cursor-pointer"
            >
              <PiShoppingBagLight className="text-xl" />
              <span>({cartCount})</span>
            </button>

            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="hover:opacity-70 transition border-b border-black w-fit cursor-pointer"
              >
                Logout
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsLoginOpen(true);
                  setIsOpen(false);
                }}
                className="hover:opacity-70 transition border-b border-black w-fit cursor-pointer"
              >
                Login
              </button>
            )}

            <button
              onClick={() => {
                setShowHelp(true);
                setIsOpen(false);
              }}
              className="hover:opacity-70 transition border-b border-black w-fit cursor-pointer"
            >
              Help
            </button>
          </div>
        </div>

        <div
          ref={menuRef}
          className={`fixed inset-0 bg-white z-100 transition-transform duration-1000 ease-[cubic-bezier(0.83,0,0.17,1)] ${isOpen ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-12 h-full pt-40 px-8 md:px-20 overflow-y-auto pb-20">
            <div className="md:col-span-5 md:flex items-center justify-center relative">
              <div className="relative w-full h-125 flex gap-3.5 items-center justify-center">
                <h1
                  aria-label="ZYRA"
                  className="absolute text-[12vw] font-[didot] text-black tracking-[0.1rem] z-10 select-none"
                >
                  {"ZYRA".split("").map((c, i) => (
                    <span
                      key={i}
                      aria-hidden="true"
                      className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]"
                    >
                      <span data-zc className="inline-block">
                        {c}
                      </span>
                    </span>
                  ))}
                </h1>
                <div
                  data-photo
                  className="relative w-55 h-70 z-0 overflow-hidden shadow-2xl"
                >
                  {images.map((src, i) => (
                    <div
                      key={src}
                      ref={(el) => {
                        imgRefs.current[i] = el;
                      }}
                      className="absolute inset-0"
                    >
                      <div className="absolute inset-0 will-change-transform">
                        <Image
                          src={src}
                          alt={i === currentImg ? "loop-model" : ""}
                          fill
                          sizes="300px"
                          loading="eager"
                          className="object-cover"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-4 flex space-x-15 mt-12 md:mt-0 text-left md:pl-10">
              <div data-col>
                <p className="text-[9px] uppercase tracking-[0.2em] text-black/40 mb-5">
                  |01| New In
                </p>
                <ul className="space-y-3 text-[11px] uppercase tracking-widest font-medium text-black">
                  <li data-li className="hover:line-through cursor-pointer">
                    The New
                  </li>
                  <li data-li className="hover:line-through cursor-pointer">
                    The Item
                  </li>
                  <li data-li className="hover:line-through cursor-pointer">
                    Into the Process
                  </li>
                </ul>
              </div>
              <div data-col>
                <p className="text-[9px] uppercase tracking-[0.2em] text-black/40 mb-5">
                  |02| Collection
                </p>
                <ul className="space-y-3 text-[11px] uppercase tracking-widest font-medium text-black">
                  <li data-li className="hover:line-through cursor-pointer">
                    Dresses
                  </li>
                  <li data-li className="hover:line-through cursor-pointer">
                    T-Shirts
                  </li>
                  <li data-li className="hover:line-through cursor-pointer">
                    Jeans
                  </li>
                </ul>
              </div>
            </div>

            <div className="md:col-span-3 space-y-4 text-left">
              {["Woman", "Man", "Kids", "Perfumes", "Travel Mode"].map(
                (item) => (
                  <div key={item} className="overflow-hidden">
                    <a
                      href="#"
                      data-big
                      className="block text-4xl md:text-5xl text-black font-medium uppercase tracking-tighter"
                    >
                      <SplitText>{item}</SplitText>
                    </a>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>

        {showHelp && (
          <div className="fixed inset-0 z-20000 bg-white">
            <button
              onClick={() => {
                setShowHelp(false);
                document.body.style.overflow = "auto";
                document.body.style.paddingRight = "0px";
              }}
              className="absolute top-8 right-8 z-21000 text-xs tracking-widest uppercase border-b border-black text-black hover:opacity-50"
            >
              CLOSE ✕
            </button>
            <Help />
          </div>
        )}

        <Search isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      </nav>
    </header>
  );
}

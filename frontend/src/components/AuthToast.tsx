"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Check } from "lucide-react";

interface AuthToastProps {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
}

export default function AuthToast({
  isOpen,
  title,
  subtitle,
  onClose,
}: AuthToastProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !cardRef.current || !barRef.current) return;

    const tl = gsap.timeline({
      onComplete: () => onClose(),
    });

    gsap.set(cardRef.current, { y: 28, opacity: 0, scale: 0.94 });
    if (ringRef.current) {
      gsap.set(ringRef.current, { scale: 0.5, rotate: -35, opacity: 0 });
    }
    gsap.set(barRef.current, { scaleX: 1, transformOrigin: "left center" });

    tl.to(cardRef.current, {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.55,
      ease: "expo.out",
    })
      .to(
        ringRef.current,
        {
          scale: 1,
          rotate: 0,
          opacity: 1,
          duration: 0.45,
          ease: "back.out(2.2)",
        },
        0.12
      )
      .to(
        barRef.current,
        {
          scaleX: 0,
          duration: 2.2,
          ease: "none",
        },
        0.2
      )
      .to(cardRef.current, {
        y: -16,
        opacity: 0,
        scale: 0.97,
        duration: 0.4,
        ease: "power3.in",
      });

    return () => {
      tl.kill();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-8 right-8 z-100001 pointer-events-none px-4 sm:px-0">
      <div
        ref={cardRef}
        className="relative overflow-hidden bg-[#111111]/95 backdrop-blur-md text-[#FBF3E4] px-6 py-4 min-w-72.5 max-w-sm shadow-[0_24px_60px_rgba(0,0,0,0.35)] border border-[#FBF3E4]/15"
      >
        <div className="flex items-center gap-4">
          <div
            ref={ringRef}
            className="w-9 h-9 rounded-full bg-[#FBF3E4] text-[#111111] flex items-center justify-center shrink-0"
          >
            <Check size={16} strokeWidth={2.5} />
          </div>

          <div className="min-w-0">
            <p className="text-[9px] uppercase tracking-[0.28em] text-[#FBF3E4]/50">
              ZYRA Archive
            </p>
            <p className="font-[didot] text-xl leading-snug tracking-wide truncate">
              {title}
            </p>
            {subtitle && (
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#FBF3E4]/80 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div
          ref={barRef}
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-linear-to-r from-[#FBF3E4]/40 via-[#FBF3E4] to-[#FBF3E4]/40"
        />
      </div>
    </div>
  );
}
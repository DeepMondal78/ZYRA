"use client";
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import Image from "next/image";
import { useCart } from "../context/CartContext";
import useLenis from "../hooks/useLenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

interface Product {
  _id: string;
  name: string;
  price: number;
  image: string;
  description?: string;
}

/* ছবির path শুধু "uploads/a.jpg" ধরনের হলে সামনে API বসে, নইলে যেমন আছে তেমনই */
const imgSrc = (src: string) => {
  const clean = (src || "").replace(/\\/g, "/").trim();
  if (!clean) return "/zara14.webp";
  if (/^(https?:)?\/\//.test(clean) || clean.startsWith("/") || clean.startsWith("data:")) {
    return clean;
  }
  return `${API_URL}/${clean.replace(/^\/+/, "")}`;
};

const isUnoptimizedUrl = (url: string) =>
  url.startsWith("data:") ||
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(url);

export default function Collection() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { addToCart, cart } = useCart() as {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    addToCart: (product: any) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    cart: any[];
  };

  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(8);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const [clickedProductId, setClickedProductId] = useState<string | null>(null);

  const lenis = useLenis() as { resize?: () => void } | undefined;

  /* ---------- data আনা ---------- */
  useEffect(() => {
    const ctrl = new AbortController();

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_URL}/api/products`, {
          signal: ctrl.signal,
          cache: "no-store",
        });
        if (!res.ok) {
          throw new Error(`Server replied ${res.status} ${res.statusText}`);
        }

        const data = await res.json();
        const list: Product[] | null = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
            ? data.products
            : Array.isArray(data?.data)
              ? data.data
              : null;

        if (!list) {
          throw new Error(
            "Unexpected response: expected an array of products, got " +
              JSON.stringify(data).slice(0, 120),
          );
        }

        setDbProducts(list);
      } catch (e) {
        if (ctrl.signal.aborted) return;
        console.error("ZYRA products fetch failed:", e);
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    })();

    return () => ctrl.abort();
  }, [reloadKey]);

  /* ---------- Load More-এর পর Lenis আর ScrollTrigger-এর মাপ ঠিক করা ---------- */
  useEffect(() => {
    if (loading || error || dbProducts.length === 0) return;

    if (visibleCount > 8) {
      ScrollTrigger.refresh();
      if (lenis?.resize) lenis.resize();

      const timeout = setTimeout(() => {
        ScrollTrigger.refresh();
        if (lenis?.resize) lenis.resize();
        window.dispatchEvent(new Event("resize"));
      }, 500);

      return () => clearTimeout(timeout);
    }
  }, [visibleCount, lenis, dbProducts, loading, error]);

  /* ---------- কার্ড আসার animation ---------- */
  useEffect(() => {
    if (loading || error || dbProducts.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".product-card",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: ".product-grid",
            start: "top 90%",
            once: true,
            refreshPriority: -2,
          },
        },
      );
    }, containerRef);

    /* কার্ড বসার পর জায়গা আবার হিসাব, যাতে কার্ড অদৃশ্য না থাকে */
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 300);

    return () => {
      window.clearTimeout(t);
      ctx.revert();
    };
  }, [visibleCount, dbProducts, loading, error]);

  const showMoreProducts = () => {
    setVisibleCount(dbProducts.length);
    document.body.style.height = "auto";
  };

  const safeCart = cart ?? [];

  return (
    <section
      ref={containerRef}
      className="relative w-full bg-[#ffefef] pt-24 md:pt-32 pb-56 px-4 md:px-10"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-baseline mb-16 border-b border-black/10 pb-6">
        <div>
          <h1 className="text-4xl md:text-6xl font-[didot] tracking-tight text-black uppercase">
            View All
          </h1>
          <p className="text-[10px] uppercase tracking-[0.3em] mt-2 text-black/50">
            Summer Collection 2026
          </p>
        </div>

        <div className="flex justify-between md:justify-end w-full md:w-auto gap-8 mt-8 md:mt-0 text-[10px] uppercase tracking-widest">
          <div className="flex gap-8">
            <button className="hover:underline underline-offset-4 cursor-pointer">
              Filter
            </button>
            <button className="hover:underline underline-offset-4 cursor-pointer">
              Sort By
            </button>
          </div>
          <span className="text-black/30">
            {loading ? "..." : dbProducts.length} Products
          </span>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="w-full py-32 flex justify-center items-center font-[didot] text-xl tracking-widest uppercase text-black/40 animate-pulse">
          Loading ZYRA Collection...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="w-full py-24 flex flex-col items-center gap-4 text-center"
        >
          <p className="font-[didot] text-xl tracking-widest uppercase text-black">
            Could not load products
          </p>
          <p className="max-w-xl wrap-break-word font-mono text-[11px] text-red-700">
            {error}
          </p>
          <p className="font-mono text-[10px] text-black/50">
            {API_URL}/api/products
          </p>
          <button
            onClick={() => setReloadKey((k) => k + 1)}
            className="border border-black px-8 py-3 text-[11px] uppercase tracking-widest cursor-pointer hover:bg-black hover:text-white transition-colors"
          >
            Try again
          </button>
        </div>
      ) : dbProducts.length === 0 ? (
        <div className="w-full py-32 text-center font-[didot] text-xl tracking-widest uppercase text-black/40">
          No products found
        </div>
      ) : (
        <div className="product-grid grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-20">
          {dbProducts.slice(0, visibleCount).map((product, index) => {
            const isAlreadyInCart = safeCart.some(
              (item) => item.id === product._id,
            );
            const resolvedSrc = brokenIds[product._id]
              ? "/zara14.webp"
              : imgSrc(product.image);

            let buttonText = "+ Add to Cart";
            if (clickedProductId === product._id) {
              buttonText = "✓ Added to Cart";
            } else if (isAlreadyInCart) {
              buttonText = "Already in Cart";
            }

            const add = (e: React.MouseEvent) => {
              e.stopPropagation();
              if (isAlreadyInCart) return;

              addToCart({
                id: product._id,
                name: product.name,
                price: String(product.price),
                img: product.image,
              });

              // "Added to Cart"
              setClickedProductId(product._id);
              setTimeout(() => {
                setClickedProductId(null);
              }, 1200);
            };

            return (
              <div
                key={product._id}
                className="product-card group relative cursor-pointer"
              >
                <div
                  className="relative aspect-3/4 w-full overflow-hidden bg-white/30"
                  style={{ aspectRatio: "3 / 4" }}
                >
                  <Image
                    src={resolvedSrc}
                    alt={product.name}
                    fill
                    priority={index <= 3}
                    unoptimized={isUnoptimizedUrl(resolvedSrc)}
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 50vw, 25vw"
                    onError={() =>
                      setBrokenIds((prev) =>
                        prev[product._id] ? prev : { ...prev, [product._id]: true },
                      )
                    }
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  />

                  <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full md:group-hover:translate-y-0 transition-transform duration-500 bg-white/90 backdrop-blur-sm text-center hidden md:block z-20">
                    <button
                      onClick={add}
                      className={`w-full text-[10px] uppercase tracking-widest font-bold transition py-2 cursor-pointer 
                        ${isAlreadyInCart ? "text-amber-700/70 font-medium cursor-not-allowed" : "text-gray-600 hover:text-black"} 
                        ${clickedProductId === product._id ? "text-emerald-600" : ""}`}
                    >
                      {buttonText}
                    </button>
                  </div>
                </div>

                {/* Info Section */}
                <div className="mt-4 flex flex-col md:flex-row justify-between items-start">
                  <div className="max-w-[80%]">
                    <h3 className="text-[11px] md:text-[13px] uppercase tracking-wider text-black leading-tight">
                      {product.name}
                    </h3>
                    <p className="text-[9px] text-black/40 mt-1 uppercase">
                      {isAlreadyInCart ? "In Your Bag" : "New Arrival"}
                    </p>
                  </div>
                  <span className="text-[11px] md:text-[13px] font-medium text-black">
                    ${product.price}
                  </span>
                </div>

                {/* Mobile Add to Cart Button */}
                <button
                  onClick={add}
                  className={`w-full mt-3 py-3 border text-[9px] uppercase tracking-widest md:hidden transition-colors cursor-pointer
                    ${
                      isAlreadyInCart
                        ? "border-amber-600/20 text-amber-700/70 bg-amber-500/5 cursor-not-allowed"
                        : "border-black/10 text-gray-500 active:bg-black active:text-white"
                    }
                    ${clickedProductId === product._id ? "border-emerald-500/30 text-emerald-600 bg-emerald-500/5" : ""}`}
                >
                  {clickedProductId === product._id
                    ? "✓ Added"
                    : isAlreadyInCart
                      ? "Already in Cart"
                      : "Add to Cart"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Load More Section */}
      {!loading && !error && visibleCount < dbProducts.length && (
        <div className="mt-32 flex justify-center pb-20">
          <button
            onClick={showMoreProducts}
            className="group relative overflow-hidden border border-black px-12 py-4 cursor-pointer"
          >
            <span className="relative z-10 text-[11px] uppercase tracking-widest text-gray-500 group-hover:text-white group-active:text-white transition-colors duration-500">
              Load More
            </span>
            <div className="absolute inset-0 z-0 translate-y-full bg-black transition-transform duration-500 group-hover:translate-y-0"></div>
          </button>
        </div>
      )}
    </section>
  );
}
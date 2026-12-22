"use client";
import { useState, useEffect } from "react";
import Lenis from "../hooks/useLenis";
import Loader from "../components/Loader";
import Overlay from "../components/RevealOverlay";
import CookieConsent from "../components/CookieConsent";
import Navbar from "../components/Navbar";
import Cursor from "../components/Cursor";
import Hero from "../components/Hero";
import About from "../components/About";
import VideoSection from "../components/VideoSection";
import Collection from "../components/Collection";
import Buy from "../app/checkout/buy";
import { useCart } from "../context/CartContext";
import CartDrawer from "../components/CartDrawer";
import Login from "../components/Login";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Featured from "../components/Featured";
import Lookbook from "../components/Lookbook";
import Footer from "../components/Footer";

export default function Page() {
  const [isLoading, setIsLoading] = useState(true);
  const { isCartOpen, setIsCartOpen, isLoginOpen, setIsLoginOpen } = useCart();

  Lenis();

  useEffect(() => {
    if (typeof window !== "undefined" && window.history.scrollRestoration) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      ScrollTrigger.refresh();
      window.scrollTo(0, 0);
    }
  }, [isLoading]);

  useEffect(() => {
    if (isLoginOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isLoginOpen]);

  return (
    <main className="bg-white min-h-screen relative">
      {isLoading && <Loader onLoadingComplete={() => setIsLoading(false)} />}

      <div className={`transition-opacity duration-500 ${isLoading ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
        <Overlay />
        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
        <Buy />

        {isLoginOpen && (
          <div className="fixed inset-0 z-[20000] overflow-y-auto bg-white">
            <button
              onClick={() => setIsLoginOpen(false)}
              className="fixed top-8 right-8 z-[21000] text-xs tracking-widest uppercase border-b border-black text-black hover:opacity-50 cursor-pointer"
            >
              CLOSE ✕
            </button>
            <Login />
          </div>
        )}

        <div className="relative w-full overflow-hidden">
          <CookieConsent />
          <Cursor />
          <Navbar />
          <Hero isLoading={isLoading} />
          <About />
          <Featured />
          <VideoSection />
          <Collection />
          <Lookbook />
          <Footer />
        </div>
      </div>
    </main>
  );
}
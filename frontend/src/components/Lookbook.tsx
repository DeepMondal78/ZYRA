"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

/* background-এর আলো আর ঢেউ, এই দুটো বদলে মনের মতো করো */
const LIGHT = 1.0; // মোট উজ্জ্বলতা (০.৬ হালকা, ১.৬ বেশি)
const RIPPLE = 0.04; // mouse-এর ঢেউয়ের জোর

const QUOTE =
  "Fashion is not just about clothes, it\u2019s about the story you tell without speaking.";

const BRAND_STATEMENT =
  "ZYRA is more than a brand. It is an exploration of timeless elegance, crafted for those who find beauty in simplicity and strength in minimalism.";

const VERT = `
attribute vec2 p;
varying vec2 vUv;
void main(){ vUv = p*0.5+0.5; gl_Position = vec4(p,0.0,1.0); }`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform vec2 uAmb;
uniform float uTime, uMotion, uLight, uReveal, uScroll, uMouseP;
uniform vec3 uDrops[8];

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x),
             mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y);
}
float fbm2(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<2;i++){ v += a*noise(p); p = p*2.03 + vec2(7.1,3.7); a *= 0.5; }
  return v;
}
float fbm3(vec2 p){
  float v = 0.0, a = 0.5;
  for(int i=0;i<3;i++){ v += a*noise(p); p = p*2.03 + vec2(7.1,3.7); a *= 0.5; }
  return v;
}

float height(vec2 uv, float asp){
  vec2 q = uv*vec2(asp,1.0)*1.5;
  q.y += uScroll*0.9;
  float t = uTime*0.04*uMotion;
  vec2 w = vec2(fbm2(q+vec2(0.0,t)), fbm2(q+vec2(4.7,1.3)-t));
  float h = fbm3(q + 2.0*w + t*0.6);
  for(int i=0;i<8;i++){
    vec3 d = uDrops[i];
    float age = uTime - d.z;
    if(age > 0.0 && age < 7.0){
      float r = age*0.16;
      float x = length((uv-d.xy)*vec2(asp,1.0)) - r;
      h += sin(x*34.0) * exp(-x*x*140.0) * exp(-age*0.55) * ${RIPPLE.toFixed(3)} * uMotion;
    }
  }
  return h;
}

void main(){
  float asp = uRes.x/uRes.y;
  float e = 2.0/uRes.y;
  float h  = height(vUv, asp);
  float hx = height(vUv+vec2(e,0.0), asp);
  float hy = height(vUv+vec2(0.0,e), asp);
  vec3 n = normalize(vec3((h-hx)/e*0.10, (h-hy)/e*0.10, 1.0));

  vec3 warm = vec3(1.0,1.0,1.0);

  /* নিজে নিজে ঘোরা আলো */
  vec2 da = (uAmb - vUv)*vec2(asp,1.0);
  vec3 La = normalize(vec3(da,0.55));
  float fa = 1.0/(1.0+dot(da,da)*5.0);
  float sa = pow(max(dot(n,normalize(La+vec3(0.0,0.0,1.0))),0.0), 36.0);
  float dfa = max(dot(n,La),0.0);

  /* mouse-এর আলো */
  vec2 dm = (uMouse - vUv)*vec2(asp,1.0);
  vec3 Lm = normalize(vec3(dm,0.4));
  float fm = 1.0/(1.0+dot(dm,dm)*14.0)*uMouseP;
  float sm = pow(max(dot(n,normalize(Lm+vec3(0.0,0.0,1.0))),0.0), 30.0);
  float dfm = max(dot(n,Lm),0.0);

  vec3 col = vec3(0.031);
  col += warm*((dfa*0.05 + sa*0.5)*fa)*uLight;
  col += warm*((dfm*0.07 + sm*0.8)*fm + fm*0.05)*uLight;
  col += warm*smoothstep(0.35,0.9,h)*0.02;

  vec2 c = vUv - 0.5;
  col *= 1.0 - smoothstep(0.3,0.9,length(c*vec2(1.0,1.15)))*0.6;

  /* কেন্দ্র থেকে ছড়িয়ে পড়া reveal */
  float d = length((vUv-vec2(0.5,0.5))*vec2(asp,1.0));
  float r = uReveal*(asp*0.5+0.75);
  float mask = 1.0 - smoothstep(r-0.18, r, d);
  float ring = smoothstep(r-0.22, r-0.04, d) * (1.0 - smoothstep(r-0.04, r+0.02, d));
  col = mix(vec3(0.031), col, mask) + warm*ring*0.18*(1.0-uReveal*0.6)*step(0.001,uReveal);

  gl_FragColor = vec4(col,1.0);
}`;

const Lookbook = () => {
  const gridRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const section = gridRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    /* ---------- জলের মতো আলোর WebGL background ---------- */
    const R = { v: reduce ? 1 : 0 }; // reveal-এর মান (animation এটাকে ০ থেকে ১ করে)
    const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, p: 0, tp: 0 };
    let scrollP = 0;
    let visible = false;
    let dirty = true;
    let lastRev = -1;
    let lastDraw = -1;
    let nowT = 0;
    const drops = new Float32Array(24);
    for (let i = 0; i < 8; i++) drops[i * 3 + 2] = -1000;
    let di = 0;
    let lastX = -1;
    let lastY = -1;
    let lastT = -10;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "low-power",
    });

    let prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    const U: Record<string, WebGLUniformLocation | null> = {};

    if (gl) {
      const mk = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          console.warn(gl.getShaderInfoLog(s));
        }
        return s;
      };
      prog = gl.createProgram()!;
      gl.attachShader(prog, mk(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      ["uRes", "uMouse", "uAmb", "uTime", "uMotion", "uLight", "uReveal", "uScroll", "uMouseP"].forEach(
        (n) => {
          U[n] = gl.getUniformLocation(prog!, n);
        },
      );
      U.drops = gl.getUniformLocation(prog, "uDrops[0]");
      gl.uniform1f(U.uMotion, reduce ? 0 : 1);
      gl.uniform1f(U.uLight, LIGHT);
    }

    const size = () => {
      if (!gl) return;
      const w = Math.max(2, Math.round(section.clientWidth * 0.5));
      const h = Math.max(2, Math.round(section.clientHeight * 0.5));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      dirty = true;
    };
    const ro = new ResizeObserver(size);
    ro.observe(section);
    size();

    const draw = (t: number) => {
      if (!gl) return;
      const amb = [0.5 + 0.32 * Math.sin(t * 0.23), 0.5 + 0.28 * Math.cos(t * 0.31)];
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uMouse, m.x, m.y);
      gl.uniform2f(U.uAmb, amb[0], amb[1]);
      gl.uniform1f(U.uTime, t);
      gl.uniform1f(U.uReveal, R.v);
      gl.uniform1f(U.uScroll, scrollP);
      gl.uniform1f(U.uMouseP, m.p);
      gl.uniform3fv(U.drops, drops);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (time: number) => {
      nowT = time;
      if (!visible || !gl) return;

      if (reduce) {
        if (dirty) {
          draw(0);
          dirty = false;
        }
        return;
      }

      m.x += (m.tx - m.x) * 0.12;
      m.y += (m.ty - m.y) * 0.12;
      m.p += (m.tp - m.p) * 0.06;

      /* reveal এখনও ০ হলে আঁকার দরকার নেই */
      if (R.v <= 0.001 && lastRev <= 0.001) return;
      lastRev = R.v;

      if (time - lastDraw < 1 / 30) return; // ৩০fps-এ আঁকা
      lastDraw = time;
      draw(time);
    };
    gsap.ticker.add(tick);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      dirty = true;
    });
    io.observe(section);

    /* mouse নিলে আলো আর ঢেউ */
    const onMove = (e: PointerEvent) => {
      if (reduce || !fine) return;
      const r = section.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = 1 - (e.clientY - r.top) / r.height;
      m.tx = x;
      m.ty = y;
      m.tp = 1;
      const dx = (x - lastX) * (r.width / r.height);
      const dy = y - lastY;
      if (nowT - lastT > 0.09 && Math.hypot(dx, dy) > 0.02) {
        drops[di * 3] = x;
        drops[di * 3 + 1] = y;
        drops[di * 3 + 2] = nowT;
        di = (di + 1) % 8;
        lastX = x;
        lastY = y;
        lastT = nowT;
      }
    };
    const onLeave = () => {
      m.tp = 0;
    };
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);

    /* ---------- content-এর animation ---------- */
    const ctx = gsap.context(() => {
      const P = -2; // উপরের section-গুলোর pin-এর পরে হিসাব হবে

      /* background আর scroll-এর সম্পর্ক (ভাঁজ সরে) */
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        refreshPriority: P,
        onUpdate: (self) => {
          scrollP = self.progress;
        },
      });

      const floatingImages = gsap.utils.toArray<HTMLElement>(".floating-img", section);

      if (!reduce) {
        const zChars = gsap.utils.toArray<HTMLElement>(".lb-z", section);
        const lines = gsap.utils.toArray<HTMLElement>(".lb-line-wrap", section);

        gsap.set(zChars, { yPercent: 125, rotate: 9, transformOrigin: "0% 100%" });
        lines.forEach((line) =>
          gsap.set(line.querySelectorAll(".lb-ch"), {
            yPercent: 120,
            rotate: 7,
            transformOrigin: "0% 100%",
          }),
        );

        /* এক master timeline: আগে background ফোটে, তারপর একে একে content */
        const master = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 78%",
            toggleActions: "play none none reverse",
            refreshPriority: P,
          },
        });

        master.to(R, { v: 1, duration: 2.4, ease: "power2.inOut" }, 0);

        master.to(
          zChars,
          { yPercent: 0, rotate: 0, duration: 1.3, ease: "expo.out", stagger: 0.09 },
          0.55,
        );

        lines.forEach((line, i) => {
          master.to(
            line.querySelectorAll(".lb-ch"),
            {
              yPercent: 0,
              rotate: 0,
              duration: 1.3,
              ease: "expo.out",
              stagger: { each: 0.02, from: "start" },
            },
            1.0 + i * 0.3,
          );
        });

        /* ZYRA আর বাক্যের লাইন scroll করলে আলাদা দিকে সামান্য সরে */
        gsap.fromTo(
          ".lb-label",
          { x: 0 },
          {
            x: 90,
            ease: "none",
            scrollTrigger: {
              trigger: ".lb-head",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
              invalidateOnRefresh: true,
              refreshPriority: P,
            },
          },
        );
        lines.forEach((line, i) => {
          gsap.fromTo(
            line,
            { x: i % 2 ? 36 : -36 },
            {
              x: i % 2 ? -36 : 36,
              ease: "none",
              scrollTrigger: {
                trigger: ".lb-head",
                start: "top bottom",
                end: "bottom top",
                scrub: true,
                invalidateOnRefresh: true,
                refreshPriority: P,
              },
            },
          );
        });

        /* ছবি */
        floatingImages.forEach((image, index) => {
          const visual = image.querySelector<HTMLElement>(".image-inner");

          // reveal (yPercent, তাই নিচের parallax-এর y-এর সাথে লড়ে না)
          gsap.fromTo(
            image,
            { opacity: 0, yPercent: 16, clipPath: "inset(12% 6% 12% 6%)" },
            {
              opacity: 1,
              yPercent: 0,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.5,
              ease: "power3.out",
              scrollTrigger: {
                trigger: image,
                start: "top 90%",
                toggleActions: "play none none reverse",
                refreshPriority: P,
              },
            },
          );

          // Smooth image parallax
          gsap.fromTo(
            image,
            { y: index % 2 === 0 ? 25 : -25 },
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
                refreshPriority: P,
              },
            },
          );

          // Inner image depth movement
          if (visual) {
            gsap.fromTo(
              visual,
              { scale: 1.18, yPercent: -5 },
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
                  refreshPriority: P,
                },
              },
            );
          }
        });

        /* quote: শব্দ ধরে ধরে ওঠে */
        const qw = gsap.utils.toArray<HTMLElement>(".lb-qw", section);
        if (qw.length) {
          gsap.fromTo(
            qw,
            { y: 34, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 1.1,
              ease: "power3.out",
              stagger: 0.05,
              scrollTrigger: {
                trigger: ".lookbook-quote",
                start: "top 88%",
                toggleActions: "play none none reverse",
                refreshPriority: P,
              },
            },
          );
        }

        /* brand statement */
        const statementChars = gsap.utils.toArray<HTMLElement>(".statement-char", section);
        if (statementChars.length) {
          gsap.to(statementChars, {
            color: "#ffffff",
            stagger: 0.1,
            scrollTrigger: {
              trigger: ".lookbook-statement",
              start: "top 80%",
              end: "bottom 20%",
              scrub: true,
              refreshPriority: P,
            },
          });
        }
      }
    }, section);

    /* MOUSE MOVEMENT: ছবিগুলো mouse-এর সাথে সামান্য সরে (শুধু mouse থাকলে) */
    const mouseImages = gsap.utils.toArray<HTMLElement>(".floating-img", section);
    const mouseSetters = mouseImages.map((image) =>
      gsap.quickTo(image, "x", { duration: 1.8, ease: "power3.out" }),
    );

    const handleMouseMove = (e: MouseEvent) => {
      if (!fine || reduce) return;
      const rect = section.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      mouseSetters.forEach((set, index) => set(x * (10 + index * 3)));
    };
    const handleMouseLeave = () => {
      mouseSetters.forEach((set) => set(0));
    };
    section.addEventListener("mousemove", handleMouseMove);
    section.addEventListener("mouseleave", handleMouseLeave);

    /* উপরের section-এর pin আর ছবি/font লোডের পর জায়গা আবার হিসাব */
    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 400);
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", refresh);
      section.removeEventListener("mousemove", handleMouseMove);
      section.removeEventListener("mouseleave", handleMouseLeave);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
      ctx.revert();
      if (gl) {
        if (buf) gl.deleteBuffer(buf);
        if (prog) gl.deleteProgram(prog);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
  }, []);

  return (
    <section
      ref={gridRef}
      className="relative min-h-screen bg-[#080808] py-32 px-6 overflow-hidden"
    >
      {/* পুরো section-এর background animation */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <div className="lb-head relative z-10 mx-auto mb-24 max-w-7xl">
        {/* ছোট লেবেল সারি */}
        <div className="flex items-center justify-between font-[didot] text-[110px] uppercase tracking-tight">
          <span aria-label="ZYRA" className="lb-label text-white/70">
            {"ZYRA".split("").map((c, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="inline-block overflow-hidden py-[0.06em] align-top"
              >
                <span className="lb-z inline-block">{c}</span>
              </span>
            ))}
          </span>
        </div>

        {/* মূল বাক্য */}
        <h2
          aria-label="The only brand you need for your luxury lifestyle."
          className="mt-12 text-left font-[didot] text-white md:mt-16"
          style={{
            fontSize: "clamp(2.6rem, 7.4vw, 8.6rem)",
            lineHeight: 1.02,
            letterSpacing: "-0.02em",
          }}
        >
          {[
            { t: "The only brand", c: "text-white" },
            { t: "you need for your", c: "text-white" },
            { t: "luxury lifestyle.", c: "text-zinc-500" },
          ].map((ln, li) => (
            <span
              key={li}
              aria-hidden="true"
              className={`lb-line-wrap block ${ln.c} ${li === 1 ? "md:pl-[6vw]" : ""} ${li === 2 ? "md:pl-[14vw]" : ""}`}
            >
              {ln.t.split(" ").map((w, wi) => (
                <span
                  key={wi}
                  className="mr-[0.22em] inline-block whitespace-nowrap"
                >
                  {w.split("").map((c, ci) => (
                    <span
                      key={ci}
                      className="inline-block overflow-hidden py-[0.06em] align-top"
                    >
                      <span className="lb-ch inline-block">{c}</span>
                    </span>
                  ))}
                </span>
              ))}
            </span>
          ))}
        </h2>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-12 gap-4">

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
          <p
            aria-label={QUOTE}
            className="lookbook-quote text-zinc-400 font-serif italic text-2xl leading-relaxed"
          >
            {QUOTE.split(" ").map((w, i) => (
              <span key={i}>
                <span aria-hidden="true" className="lb-qw inline-block">
                  {w}
                </span>{" "}
              </span>
            ))}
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

      {/* BRAND STATEMENT */}
      <div className="lookbook-statement relative z-10 mx-auto mt-40 max-w-5xl text-center">
        <h4 className="text-zinc-600 uppercase tracking-[0.5em] text-xs mb-12 font-mono">
          Our Philosophy
        </h4>

        <p className="text-4xl md:text-6xl font-[didot] leading-tight text-zinc-800 transition-colors duration-500">
          {BRAND_STATEMENT.split(" ").map((word, i) => (
            <span key={i} className="statement-char inline-block mr-3 mb-2">
              {word}
            </span>
          ))}
        </p>

        <div className="mt-16 w-px h-24 bg-linear-to-b from-white/20 to-transparent mx-auto"></div>
      </div>
    </section>
  );
};

export default Lookbook;
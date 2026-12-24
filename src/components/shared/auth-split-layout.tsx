"use client";

import { SIGNIN_SLIDES, SIGNUP_SLIDES } from "@/constants";
import type { AuthSplitLayoutProps } from "@/types";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PrudentLogo } from "./prudent-logo";

const SLIDE_INTERVAL_MS = 5000;

export function AuthSplitLayout({ variant, children }: AuthSplitLayoutProps) {
  const slides = variant === "signin" ? SIGNIN_SLIDES : SIGNUP_SLIDES;
  const loopedSlides = [...slides, slides[0]];
  const [trackIndex, setTrackIndex] = useState(0);
  const [transitionEnabled, setTransitionEnabled] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setTransitionEnabled(true);
      setTrackIndex((prev) => (prev >= slides.length ? 1 : prev + 1));
    }, SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  const handleTrackTransitionEnd = () => {
    if (trackIndex === slides.length) {
      setTransitionEnabled(false);
      setTrackIndex(0);
    }
  };

  useEffect(() => {
    if (!transitionEnabled) {
      const id = window.requestAnimationFrame(() => {
        setTransitionEnabled(true);
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [transitionEnabled]);

  const displayIndex = trackIndex % slides.length;

  return (
    <main className="grid min-h-dvh grid-cols-1 bg-surface lg:grid-cols-2">
      <section className="hidden flex-col justify-between border-r border-on-surface bg-primary p-10 text-white lg:flex xl:p-14">
        <Link href="/" className="inline-flex w-fit items-center gap-3">
          <PrudentLogo />
          <div>
            <p className="text-sm font-bold tracking-tight text-white">
              Prudent Monitoring
            </p>
            <p className="text-[11px] text-tertiary-container">
              Independent Transaction Oversight
            </p>
          </div>
        </Link>

        <div className="my-auto max-w-xl py-8">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
            {variant === "signin"
              ? "Verify every deployed naira with proof."
              : "Onboard to independent portfolio oversight."}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            {variant === "signin"
              ? "Track deployed capital, field inspections, and commodity price benchmarks across agriculture, commodities trading, and mining."
              : "Register as an Investor or Investee to access verified monitoring reports, milestone tracking, and live exposure telemetry."}
          </p>

          <div className="mt-8 overflow-hidden rounded-2xl border border-white/15 bg-on-surface shadow-hero">
            <div className="relative overflow-hidden">
              <div
                onTransitionEnd={handleTrackTransitionEnd}
                className={`flex ${
                  transitionEnabled
                    ? "transition-transform duration-700 ease-out"
                    : ""
                }`}
                style={{ transform: `translateX(-${trackIndex * 100}%)` }}
              >
                {loopedSlides.map((slide, idx) => (
                  <div
                    key={`${slide.url}-${idx === slides.length ? "clone" : "slide"}`}
                    className="w-full shrink-0"
                  >
                    <Image
                      src={slide.url}
                      alt={slide.alt}
                      width={800}
                      height={450}
                      priority={idx === 0}
                      sizes="(min-width: 1024px) 42vw, 100vw"
                      className="h-64 w-full object-cover xl:h-72"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center border-t border-white/10 px-5 py-3">
              <div className="flex items-center gap-1.5">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.url}
                    type="button"
                    aria-label={`Show slide ${idx + 1}`}
                    onClick={() => {
                      setTransitionEnabled(true);
                      setTrackIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === displayIndex
                        ? "w-6 bg-tertiary-container"
                        : "w-2 bg-white/25 hover:bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-white/50">
          Contractually mandated investor &amp; investee portal access.
        </p>
      </section>

      <section className="flex flex-col items-center justify-center bg-surface px-4 py-10 sm:px-8">
        <div className="w-full max-w-md rounded-xl border border-border-hairline bg-card p-6 shadow-card sm:p-8">
          {children}
        </div>
      </section>
    </main>
  );
}

import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-furniro-beige/70 via-background to-background border-b border-border/50">
      {/* Subtle ambient background accents */}
      <div className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-furniro-gold/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 size-96 rounded-full bg-furniro-gold/5 blur-3xl" />

      <div className="container-center relative z-10 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Content */}
          <div className="lg:col-span-6 flex flex-col items-start text-left space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700 ease-out">
            <div className="inline-flex items-center gap-2 rounded-full border border-furniro-gold/30 bg-furniro-gold/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-furniro-gold">
              <Sparkles className="size-3.5" />
              <span>New Season Collection</span>
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-foreground leading-[1.1]">
              Elevate Your Space with{" "}
              <span className="text-furniro-gold">Timeless</span> Design
            </h1>

            <p className="text-muted-foreground text-sm sm:text-base lg:text-lg leading-relaxed max-w-xl">
              Discover thoughtfully crafted furniture, lifestyle essentials, and
              modern accents curated for comfort, durability, and everyday
              elegance.
            </p>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto pt-1">
              <Link href="/products" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto h-12 px-8 rounded-full bg-furniro-gold hover:bg-furniro-gold/90 text-white font-semibold text-sm tracking-wide shadow-md shadow-furniro-gold/20 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer gap-2"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="size-4" />
                </Button>
              </Link>

              <Link href="/products?sort=price-asc" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto h-12 px-8 rounded-full border-border bg-background/80 backdrop-blur-xs hover:bg-accent text-foreground font-semibold text-sm tracking-wide transition-all duration-300 cursor-pointer"
                >
                  Explore Best Sellers
                </Button>
              </Link>
            </div>

            {/* Trust & Metrics Strip */}
            <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-6 mt-2 border-t border-border/70 w-full max-w-lg">
              <div>
                <p className="font-heading text-xl sm:text-2xl font-bold text-foreground">
                  190+
                </p>
                <p className="text-xs text-muted-foreground">Curated Items</p>
              </div>
              <div>
                <p className="font-heading text-xl sm:text-2xl font-bold text-foreground flex items-center gap-1">
                  4.9
                  <Star className="size-4 fill-furniro-gold text-furniro-gold" />
                </p>
                <p className="text-xs text-muted-foreground">Customer Rating</p>
              </div>
              <div>
                <p className="font-heading text-xl sm:text-2xl font-bold text-foreground">
                  24/7
                </p>
                <p className="text-xs text-muted-foreground">Express Support</p>
              </div>
            </div>
          </div>

          {/* Right Visual Showcase */}
          <div className="lg:col-span-6 relative animate-in fade-in slide-in-from-right-8 duration-700 delay-150 fill-mode-both">
            <div className="relative mx-auto w-full max-w-xl aspect-[4/3] sm:aspect-[5/4] lg:aspect-[4/4] rounded-3xl overflow-hidden border border-border/60 shadow-2xl bg-muted">
              <Image
                src="/images/hero-bg.jpg"
                alt="Modern curated interior collection"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

              {/* Top-right floating guarantee pill */}
              <div className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-2 rounded-full bg-background/90 backdrop-blur-md border border-border/60 px-3.5 py-2 shadow-lg">
                <ShieldCheck className="size-4 text-furniro-gold" />
                <span className="text-xs font-semibold text-foreground">
                  2-Year Warranty
                </span>
              </div>

              {/* Bottom-left floating glassmorphic highlight card */}
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-xs rounded-2xl bg-background/90 backdrop-blur-md border border-border/60 p-4 shadow-xl">
                <div className="flex items-center justify-between gap-4 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-furniro-gold">
                    Featured Drop
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <Truck className="size-3.5" />
                    Free Shipping
                  </span>
                </div>
                <p className="font-heading text-sm sm:text-base font-bold text-foreground">
                  Nordic &amp; Modern Living
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Up to 30% off selected seasonal pieces
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

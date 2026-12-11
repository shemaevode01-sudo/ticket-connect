import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, ChevronRight, Megaphone } from "lucide-react";

import { listAdverts } from "@/lib/booking.functions";

export function AdSlideshow() {
  const load = useServerFn(listAdverts);
  const [ads, setAds] = useState<any[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;
    load({})
      .then((result) => {
        if (isMounted) {
          setAds((result as any[]) ?? []);
          setIndex(0);
        }
      })
      .catch(() => {
        if (isMounted) setAds([]);
      });

    return () => {
      isMounted = false;
    };
  }, [load]);

  const slides = ads.flatMap((ad: any) => {
    const items = Array.isArray(ad.slides) && ad.slides.length > 0
      ? ad.slides
      : (ad.signedUrls ?? []).map((url: string, index: number) => ({ url, caption: index === 0 ? ad.content ?? "" : "" }));

    return items.map((slide: { url: string; caption: string }, i: number) => ({
      ad,
      url: slide.url,
      caption: slide.caption ?? "",
      key: `${ad.id}-${i}`,
    }));
  });

  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);

  if (slides.length === 0) return null;
  const current = slides[Math.min(index, slides.length - 1)];
  const ad = current.ad;

  return (
    <section className="mt-14 px-2 sm:px-4">
      <div className="mx-auto w-full max-w-[1400px] px-0 sm:px-2">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Megaphone className="size-5 text-primary" />
            Adverts & offers
          </h2>
          <div className="rounded-full border border-primary/10 bg-primary/5 px-3 py-1 text-sm text-muted-foreground">
            Auto-rotating product slideshow · 5 seconds per image
          </div>
        </div>
        <div className="card-soft relative overflow-hidden rounded-[24px] border border-border bg-card shadow-2xl sm:rounded-[32px]">
          <a
            href={ad.link_url ?? undefined}
            target={ad.link_url ? "_blank" : undefined}
            rel="noreferrer"
            className="block"
          >
            <div className="relative aspect-[4/3] min-h-[240px] w-full overflow-hidden bg-secondary/60 sm:aspect-[16/10] sm:min-h-[280px] lg:min-h-[360px]">
              <img
                src={current.url}
                alt={ad.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end p-4 sm:p-6 md:p-8 lg:p-10">
                <div className="w-full max-w-3xl rounded-[20px] border border-white/20 bg-black/45 p-4 text-white shadow-xl backdrop-blur-md sm:rounded-[24px] sm:p-6 lg:p-8">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-white/75">
                    Featured product
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                    {ad.title}
                  </h3>
                  {(current.caption || ad.content) && (
                    <p className="mt-3 whitespace-pre-line text-sm text-white/85 sm:text-base lg:max-w-2xl">
                      {current.caption || ad.content}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {ad.link_url && (
                      <span className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-white/90">
                        Open offer
                      </span>
                    )}
                    <span className="text-sm text-white/70">
                      {index + 1} / {slides.length} slides
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </a>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous advert image"
                onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Next advert image"
                onClick={() => setIndex((i) => (i + 1) % slides.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow"
              >
                <ChevronRight className="size-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                {slides.map((s, i) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-label={`Show advert image ${i + 1}`}
                    onClick={() => setIndex(i)}
                    className={`size-2.5 rounded-full ${i === index ? "bg-primary" : "bg-muted-foreground/40"}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

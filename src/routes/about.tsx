import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Bus } from "lucide-react";

import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About TicketConnect" },
      {
        name: "description",
        content: "Learn how TicketConnect helps travellers book and manage bus tickets across Rwanda with ease and confidence.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
        <section className="rounded-3xl border border-border bg-card p-8 shadow-sm sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">About TicketConnect</p>
              <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
                A smarter way to book bus travel across Rwanda
              </h1>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                TicketConnect helps travellers find the best bus routes, compare operators and reserve seats in one easy flow. We remove the guesswork and give every traveller clear, reliable route options.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-border bg-background/80 p-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Fast searches</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Quickly search by origin, destination, date and departure time without waiting in line.
                  </p>
                </div>
                <div className="rounded-2xl border border-border bg-background/80 p-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Clear pricing</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    See seat availability and fares up front so you can choose the option that fits your journey and budget.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/">
                    Book a trip
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/agencies">Explore agencies</Link>
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-secondary/40 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                <Bus className="size-4" />
                Our mission
              </div>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                We want every bus traveller in Rwanda to book with confidence. That means accurate route information, transparent pricing and a fast reservation process from start to finish.
              </p>
            </div>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl border border-border bg-background/80 p-6">
              <h2 className="font-semibold">What we do</h2>
              <p className="mt-3 text-sm text-muted-foreground leading-7">
                TicketConnect brings schedules, stations and operators into one platform so you can compare trips and choose the right departure without calling every agency.
              </p>
            </div>
            <div className="rounded-3xl border border-border bg-background/80 p-6">
              <h2 className="font-semibold">Why it matters</h2>
              <p className="mt-3 text-sm text-muted-foreground leading-7">
                Bus travel should be easy to plan. We reduce uncertainty by letting users see available routes, times and fares at a glance.
              </p>
            </div>
            <div className="rounded-3xl border border-border bg-background/80 p-6">
              <h2 className="font-semibold">Who it helps</h2>
              <p className="mt-3 text-sm text-muted-foreground leading-7">
                From daily commuters to weekend travellers, TicketConnect supports anyone who wants fast, reliable access to bus travel across Rwanda.
              </p>
            </div>
          </div>
          <div className="mt-10 rounded-3xl border border-border bg-secondary/30 p-8">
            <h2 className="text-xl font-semibold">Our values</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li>• Accurate route listing with clear station and destination names.</li>
              <li>• Transparent pricing and seat availability for every trip.</li>
              <li>• Fast booking without the need for an account.</li>
              <li>• Helpful support for travellers and local agencies.</li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

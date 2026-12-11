import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bus, Globe2, MapPin, Phone, Search, ArrowRight } from "lucide-react";

import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { listAgencies } from "@/lib/booking.functions";

export const Route = createFileRoute("/agencies")({
  head: () => ({
    meta: [
      { title: "Bus agencies — TicketConnect" },
      {
        name: "description",
        content:
          "Search every bus agency operating in Rwanda and see the towns they serve and their contact information.",
      },
      { property: "og:title", content: "Bus agencies — TicketConnect" },
      {
        property: "og:description",
        content: "Browse TicketConnect bus companies, their destinations and contact details.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AgenciesPage,
});

type Agency = {
  id: string;
  name: string;
  description: string | null;
  phone: string | null;
  head_office: string | null;
  destinations: string[];
};

function getAgencyCategory(agency: Agency) {
  const text = `${agency.name} ${agency.description ?? ""}`.toLowerCase();
  if (text.includes("city") || text.includes("urban") || text.includes("kigali")) return "Urban";
  if (text.includes("cross") || text.includes("regional") || text.includes("uganda") || text.includes("kenya") || text.includes("goma") || text.includes("bujumbura") || text.includes("mombasa")) return "Regional";
  return "Intercity";
}

function AgenciesPage() {
  const [q, setQ] = useState("");

  const agencyFn = useServerFn(listAgencies);

  const { data: agencies = [], isLoading: agenciesLoading } = useQuery({
    queryKey: ["bus-agencies"],
    queryFn: async () => agencyFn({}),
  });

  const term = q.trim().toLowerCase();
  const filteredAgencies = agencies.filter(
    (a) =>
      !term ||
      a.name.toLowerCase().includes(term) ||
      (a.head_office ?? "").toLowerCase().includes(term) ||
      a.destinations.some((d) => d.toLowerCase().includes(term)),
  );

  const totalDestinations = new Set(agencies.flatMap((agency) => agency.destinations)).size;
  const regionalAgencies = agencies.filter((agency) => getAgencyCategory(agency) === "Regional").length;
  const urbanAgencies = agencies.filter((agency) => getAgencyCategory(agency) === "Urban").length;
  const totalAgencies = agencies.length;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Bus agencies in Rwanda</h1>
        <p className="mt-2 text-muted-foreground">
          Search every agency operating on TicketConnect and see the towns they serve.
        </p>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md flex-1">
            <Label htmlFor="agency-search">Search</Label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="agency-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search agency, origin or destination"
                className="pl-9"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-border bg-card px-4 py-3">
              <p className="text-sm text-muted-foreground">Agencies listed</p>
              <p className="mt-1 font-display text-xl font-bold">{totalAgencies}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card px-4 py-3">
              <p className="text-sm text-muted-foreground">Towns covered</p>
              <p className="mt-1 font-display text-xl font-bold">{totalDestinations}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card px-4 py-3">
              <p className="text-sm text-muted-foreground">Regional agencies</p>
              <p className="mt-1 font-display text-xl font-bold">{regionalAgencies}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card px-4 py-3">
              <p className="text-sm text-muted-foreground">Urban agencies</p>
              <p className="mt-1 font-display text-xl font-bold">{urbanAgencies}</p>
            </div>
          </div>
        </div>

        {agenciesLoading && <p className="mt-6 text-muted-foreground">Loading agencies…</p>}
        {!agenciesLoading && filteredAgencies.length === 0 && (
          <p className="mt-6 text-muted-foreground">No agency matches that search.</p>
        )}

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredAgencies.map((a) => {
            const category = getAgencyCategory(a);
            const topDestinations = a.destinations.slice(0, 4);
            const remainingDestinations = Math.max(a.destinations.length - topDestinations.length, 0);

            return (
              <article
                key={a.id}
                className="card-soft rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                    <Bus className="size-4 text-primary" />
                    {a.name}
                  </h2>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                    {category}
                  </span>
                </div>
                {a.description && (
                  <p className="mt-2 text-sm text-muted-foreground">{a.description}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
                    <Globe2 className="size-3.5" />
                    {a.destinations.length} destinations
                  </span>
                  {a.head_office && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {a.head_office}
                    </span>
                  )}
                </div>
                <div className="mt-3 rounded-2xl border border-border/70 bg-secondary/30 p-3">
                  <p className="text-sm font-semibold">Main travel areas</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {topDestinations.join(", ")}
                    {remainingDestinations > 0 ? ` +${remainingDestinations} more` : ""}
                  </p>
                </div>
                {a.phone && (
                  <a
                    href={`tel:${a.phone.replace(/\s/g, "")}`}
                    className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary"
                  >
                    <Phone className="size-4" />
                    {a.phone}
                  </a>
                )}
              </article>
            );
          })}
        </section>

        <div className="mt-10 rounded-2xl border border-border bg-secondary/30 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Looking for trips?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Visit the travels page to search every route and book seats with a single click.
              </p>
            </div>
            <ArrowRight className="size-5 text-primary" />
          </div>
          <div className="mt-4">
            <a
              href="/travels"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              View all travels
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
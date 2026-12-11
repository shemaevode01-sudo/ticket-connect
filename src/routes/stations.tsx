import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { MapPin, Search } from "lucide-react";

import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { listStations } from "@/lib/booking.functions";

export const Route = createFileRoute("/stations")({
  head: () => ({
    meta: [
      { title: "Bus parks and stations — TicketConnect" },
      {
        name: "description",
        content:
          "Find every major bus park and station in Rwanda, the province it is in and which agencies depart from it.",
      },
      { property: "og:title", content: "Bus parks and stations in Rwanda" },
      {
        property: "og:description",
        content: "Where to find buses in Rwanda: bus parks, provinces and the agencies there.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StationsPage,
});

type Station = {
  id: string;
  name: string;
  city: string;
  province: string;
  description: string | null;
  agencies: string[];
};

function StationsPage() {
  const [q, setQ] = useState("");
  const [province, setProvince] = useState("");

  const stationFn = useServerFn(listStations);
  const { data: stations = [], isLoading } = useQuery({
    queryKey: ["bus-stations"],
    queryFn: async () => stationFn({}),
  });

  const provinces = useMemo(
    () => [...new Set(stations.map((s) => s.province))].sort(),
    [stations],
  );

  const term = q.trim().toLowerCase();
  const filtered = stations.filter(
    (s) =>
      (!province || s.province === province) &&
      (!term ||
        s.name.toLowerCase().includes(term) ||
        s.city.toLowerCase().includes(term) ||
        s.agencies.some((a) => a.toLowerCase().includes(term))),
  );

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Where to find buses in Rwanda</h1>
        <p className="mt-2 text-muted-foreground">
          Every main bus park and terminal, with the agencies that use it.
        </p>

        <div className="mt-6 grid max-w-2xl gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="station-search">Search</Label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="station-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Nyabugogo, Huye, Ritco…"
                className="pl-9"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="province">Province</Label>
            <select
              id="province"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
            >
              <option value="">All provinces</option>
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading && <p className="mt-6 text-muted-foreground">Loading bus parks…</p>}
        {!isLoading && filtered.length === 0 && (
          <p className="mt-6 text-muted-foreground">No bus park matches that search.</p>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filtered.map((s) => (
            <article
              key={s.id}
              className="card-soft rounded-2xl border border-border bg-card p-5"
            >
              <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                <MapPin className="size-4 text-primary" />
                {s.name}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {s.city} · {s.province}
              </p>
              {s.description && <p className="mt-2 text-sm">{s.description}</p>}
              <p className="mt-3 text-sm">
                <span className="font-semibold">Agencies here: </span>
                {s.agencies.join(", ")}
              </p>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
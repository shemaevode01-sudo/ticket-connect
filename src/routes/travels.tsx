import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, ChevronDown, Clock, MapPin, Search, Ticket } from "lucide-react";

import { SiteFooter, SiteHeader, formatRwf } from "@/components/SiteHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createBooking, listRoutes, listStations } from "@/lib/booking.functions";
import { fallbackStations, type Station } from "@/lib/stations";

export const Route = createFileRoute("/travels")({
  head: () => ({
    meta: [
      { title: "Travels — TicketConnect" },
      { name: "description", content: "Browse all available bus travels and routes in Rwanda." },
    ],
  }),
  component: TravelsPage,
});

type BusRoute = {
  id: string;
  operator: string;
  origin: string;
  destination: string;
  travel_date?: string;
  departure_time: string;
  arrival_time: string;
  price_rwf: number;
  total_seats: number;
  show_on_home?: boolean;
  active?: boolean;
};

const today = () => new Date().toISOString().slice(0, 10);

function TravelsPage() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [travelTime, setTravelTime] = useState("");
  const [query, setQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedRoute, setSelectedRoute] = useState<BusRoute | null>(null);

  const applyRouteToFilters = (r: Partial<BusRoute> | null) => {
    if (!r) return;
    if (r.origin) setOrigin(r.origin);
    if (r.destination) setDestination(r.destination);
    if (r.travel_date) setDate(r.travel_date);
    if (r.departure_time) setTravelTime((r.departure_time || "").slice(0, 5));
    if (r.operator) setQuery(r.operator);
    setSortOrder("desc");
  };

  const routeFn = useServerFn(listRoutes);
  const stationFn = useServerFn(listStations);

  const { data: routes = [] as BusRoute[] } = useQuery<BusRoute[]>({
    queryKey: ["travel-routes"],
    queryFn: async () => (await routeFn({})) as unknown as BusRoute[],
  });

  const { data: stations = [] as Station[] } = useQuery<Station[]>({
    queryKey: ["travel-stations"],
    queryFn: async () => (await stationFn({})) as unknown as Station[],
  });

  const stationList = useMemo(() => {
    const merged = [
      ...fallbackStations,
      ...stations.filter(
        (station) =>
          !fallbackStations.some(
            (fallback) =>
              fallback.province === station.province &&
              fallback.city === station.city &&
              fallback.name === station.name,
          ),
      ),
    ];
    return merged;
  }, [stations]);

  const provinces = useMemo(() => {
    const ps = [...new Set(stationList.map((s) => s.province))];
    const provinceOrder = ["Kigali City", "Southern", "Western", "Eastern", "Northern"];
    return [
      ...provinceOrder.filter((province) => ps.includes(province)),
      ...ps.filter((province) => !provinceOrder.includes(province)),
    ];
  }, [stationList]);

  const normalizeLocationValue = (value: string) =>
    value.toLowerCase().trim().replace(/\s+/g, " ");

  const normalizeLocationToken = (value: string) =>
    normalizeLocationValue(value)
      .replace(/\b(bus|taxi|park|terminal|station|stop|junction|town|center|centre|post|point|road)\b/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const locationIndex = stationList.reduce<Map<string, { province: string; city: string; name: string }>>(
    (acc, station) => {
      [station.province, station.city, station.name].forEach((value) => {
        acc.set(normalizeLocationValue(value), { province: station.province, city: station.city, name: station.name });
      });
      return acc;
    },
    new Map<string, { province: string; city: string; name: string }>(),
  );

  const matchesSelection = (routeValue: string, selectedValue: string) => {
    if (!selectedValue) return true;

    const selectedKey = normalizeLocationValue(selectedValue);
    const routeKey = normalizeLocationValue(routeValue);
    if (selectedKey === routeKey) return true;

    const selectedToken = normalizeLocationToken(selectedValue);
    const routeToken = normalizeLocationToken(routeValue);
    if (selectedToken && routeToken && (selectedToken.includes(routeToken) || routeToken.includes(selectedToken))) {
      return true;
    }

    const selectedLocation = locationIndex.get(selectedKey);
    const routeLocation = locationIndex.get(routeKey);

    if (!selectedLocation || !routeLocation) return false;

    return (
      selectedLocation.province === routeLocation.province ||
      selectedLocation.city === routeLocation.city ||
      selectedLocation.name === routeLocation.name ||
      selectedLocation.city === routeLocation.name ||
      selectedLocation.name === routeLocation.city
    );
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const originParam = params.get("origin")?.trim() ?? "";
    const destinationParam = params.get("destination")?.trim() ?? "";
    const dateParam = params.get("date")?.trim() ?? "";
    const travelTimeParam = params.get("travelTime")?.trim() ?? "";
    const queryParam = params.get("query")?.trim() ?? "";

    if (originParam) setOrigin(originParam);
    if (destinationParam) setDestination(destinationParam);
    if (dateParam) setDate(dateParam);
    if (travelTimeParam) setTravelTime(travelTimeParam);
    if (queryParam) setQuery(queryParam);
  }, []);

  const filteredRoutes = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return routes.filter((route) => {
      if (!matchesSelection(route.origin, origin)) return false;
      if (!matchesSelection(route.destination, destination)) return false;
      if (date && route.travel_date && route.travel_date !== date) return false;
      if (travelTime && !route.departure_time.startsWith(travelTime)) return false;

      if (!normalizedQuery) return true;

      return [route.operator, route.origin, route.destination].some((value) =>
        value.toLowerCase().includes(normalizedQuery),
      );
    });
  }, [routes, origin, destination, date, travelTime, query]);

  const displayRoutes = useMemo(
    () =>
      [...filteredRoutes].sort((a, b) =>
        sortOrder === "asc"
          ? a.departure_time.localeCompare(b.departure_time)
          : b.departure_time.localeCompare(a.departure_time),
      ),
    [filteredRoutes, sortOrder],
  );

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Travels</p>
            <h1 className="mt-2 font-display text-3xl font-bold">Browse all available routes</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              Browse every available route from TicketConnect, including the trips featured on the home page.
            </p>
          </div>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
            Back to home
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div>
              <Label htmlFor="travel-origin">From</Label>
              <StationSelect
                id="travel-origin"
                value={origin}
                onChange={setOrigin}
                stations={stationList}
                provinces={provinces}
                placeholder="Choose your starting region or station"
              />
            </div>
            <div>
              <Label htmlFor="travel-destination">To</Label>
              <StationSelect
                id="travel-destination"
                value={destination}
                onChange={setDestination}
                stations={stationList}
                provinces={provinces}
                placeholder="Choose your destination region or station"
              />
            </div>
            <div>
              <Label htmlFor="travel-date">Travel date</Label>
              <Input
                id="travel-date"
                type="date"
                min={today()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="travel-time">Travel time</Label>
              <Input
                id="travel-time"
                type="time"
                value={travelTime}
                onChange={(e) => setTravelTime(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] items-end">
            <div className="min-w-55">
              <Label htmlFor="travel-query">Search</Label>
              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="travel-query"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Agency or route"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl bg-secondary px-3 py-2 text-sm text-muted-foreground">
                {displayRoutes.length} travel{displayRoutes.length === 1 ? "" : "s"} available
              </div>
              <div>
                <Label htmlFor="sort-order">Sort by</Label>
                <select
                  id="sort-order"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
                  className="mt-1.5 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="desc">Departure time: latest first</option>
                  <option value="asc">Departure time: earliest first</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
          {displayRoutes.map((route) => (
            <article key={route.id} className="rounded-2xl border border-border bg-card p-2 text-xs shadow-sm">
              <div>
                <div className="text-xs font-semibold">{route.operator}</div>
                <p className="mt-1 text-sm font-medium">{route.origin} → {route.destination}</p>
                <div className="mt-1 text-lg font-bold">{route.departure_time}</div>
                <div className="mt-1 text-xs text-muted-foreground">{route.travel_date ?? today()} • {formatRwf(route.price_rwf)} • {route.total_seats} seats</div>
                <Button
                  className="mt-2 w-full text-xs py-2"
                  onClick={() => {
                    applyRouteToFilters(route);
                    setSelectedRoute(route);
                  }}
                >
                  Take a seat
                </Button>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-8 rounded-2xl border border-border bg-secondary/30 p-5 text-sm text-muted-foreground">
          <h2 className="font-display text-lg font-bold">Tracked routes</h2>
          <div className="mt-4 grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
            <article className="rounded-2xl border border-border bg-card p-3 text-sm shadow-sm">
              <div>
                <div className="text-sm font-semibold">S-line</div>
                <p className="mt-1 font-semibold">Gatumba Stop → Nyabugogo Taxi Park</p>
                <div className="mt-2 text-2xl font-extrabold">14:00</div>
                <div className="mt-1 text-sm text-muted-foreground">2026-08-05 • 5,000 RWF • 29 seats</div>
                <div className="mt-3">
                  <Button
                    className="w-full text-sm py-2"
                    onClick={() => {
                      const sample = {
                        id: "sample-1",
                        operator: "S-line",
                        origin: "Gatumba Stop",
                        destination: "Nyabugogo Taxi Park",
                        travel_date: "2026-08-05",
                        departure_time: "14:00",
                        arrival_time: "17:00",
                        price_rwf: 5000,
                        total_seats: 29,
                        show_on_home: true,
                        active: true,
                      } as BusRoute;
                      applyRouteToFilters(sample);
                      setSelectedRoute(sample);
                    }}
                  >
                    Take a seat
                  </Button>
                </div>
              </div>
            </article>

            <article className="rounded-2xl border border-border bg-card p-3 text-sm shadow-sm">
              <div>
                <div className="text-sm font-semibold">Volcano</div>
                <p className="mt-1 font-semibold">Nyabugogo Taxi Park → Downtown Kigali Bus Park</p>
                <div className="mt-2 text-2xl font-extrabold">14:00</div>
                <div className="mt-1 text-sm text-muted-foreground">2026-08-05 • 1,000 RWF • 32 seats</div>
                <div className="mt-3">
                  <Button
                    className="w-full text-sm py-2"
                    onClick={() => {
                      const sample = {
                        id: "sample-2",
                        operator: "Volcano",
                        origin: "Nyabugogo Taxi Park",
                        destination: "Downtown Kigali Bus Park",
                        travel_date: "2026-08-05",
                        departure_time: "14:00",
                        arrival_time: "17:00",
                        price_rwf: 1000,
                        total_seats: 32,
                        show_on_home: false,
                        active: true,
                      } as BusRoute;
                      applyRouteToFilters(sample);
                      setSelectedRoute(sample);
                    }}
                  >
                    Take a seat
                  </Button>
                </div>
              </div>
            </article>

            {displayRoutes.map((route) => (
              <article key={route.id} className="rounded-2xl border border-border bg-card p-3 text-sm shadow-sm">
                <div>
                  <div className="text-sm font-semibold">{route.operator}</div>
                  <p className="mt-1 font-semibold">{route.origin} → {route.destination}</p>
                  <div className="mt-2 text-2xl font-extrabold">{route.departure_time}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{route.travel_date ?? today()} • {formatRwf(route.price_rwf)} • {route.total_seats} seats</div>
                  <div className="mt-3">
                    <Button
                        className="w-full text-sm py-2"
                        onClick={() => {
                          applyRouteToFilters(route);
                          setSelectedRoute(route);
                        }}
                      >
                        Take a seat
                      </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      {selectedRoute && (
        <BookingDialog
          route={selectedRoute}
          travelDate={date || selectedRoute.travel_date || today()}
          onClose={() => setSelectedRoute(null)}
        />
      )}
      <SiteFooter />
    </div>
  );
}

function StationSelect({
  id,
  value,
  onChange,
  stations,
  provinces,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  stations: Station[];
  provinces: string[];
  placeholder: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  const normalizedQuery = query.toLowerCase().trim();
  const groupedOptions = provinces
    .map((province) => {
      const provinceStations = stations.filter((station) => station.province === province);
      const districtStations = provinceStations.filter((station) => {
        const haystack = `${station.province} ${station.city} ${station.name}`.toLowerCase();
        return !normalizedQuery || haystack.includes(normalizedQuery);
      });

      const districtGroups = Array.from(new Set(districtStations.map((station) => station.city))).map((city) => {
        const stops = districtStations.filter((station) => station.city === city);
        return {
          city,
          stops,
          primaryStation: stops.find((station) => station.kind === "main") ?? stops[0],
        };
      });

      return {
        province,
        districtCount: new Set(provinceStations.map((station) => station.city)).size,
        stations: districtStations,
        districtGroups,
      };
    })
    .filter((group) => group.stations.length > 0 || !normalizedQuery);

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setQuery(selectedValue);
    setOpen(false);
  };

  return (
    <div
      className="relative space-y-2"
      onMouseDown={() => setIsInteracting(true)}
      onMouseLeave={() => {
        if (!isInteracting) return;
        setIsInteracting(false);
        setOpen(false);
      }}
      onMouseEnter={() => setIsInteracting(true)}
    >
      <button
        type="button"
        id={`${id}-search`}
        onClick={() => setOpen((current) => !current)}
        onBlur={() => {
          setTimeout(() => {
            if (!isInteracting) {
              setOpen(false);
            }
          }, 140);
        }}
        className="mt-1.5 flex w-full items-center justify-between rounded-xl border border-input bg-background px-3 py-2 text-left text-xs shadow-sm sm:text-sm"
      >
        <span className={value ? "text-foreground" : "text-muted-foreground"}>{value || placeholder}</span>
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-1 text-xs text-muted-foreground">
          {groupedOptions.reduce((count, group) => count + group.stations.length, 0)} suggestions available.
        </div>
      )}
      {open && (
        <div className="absolute inset-x-0 top-full z-20 overflow-hidden rounded-b-2xl border border-input border-t-0 bg-background shadow-lg">
          <div className="border-b border-border bg-background/95 p-3">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                setOpen(true);
                setIsInteracting(true);
              }}
              placeholder="Search province, district or bus stop"
              autoComplete="off"
              className="h-9"
            />
          </div>
          <div className="max-h-80 overflow-auto p-2">
            {groupedOptions.length > 0 ? (
              groupedOptions.map((group) => (
                <div key={group.province} className="mb-4 rounded-2xl border border-border/70 bg-background/70 p-2">
                  <div className="mb-2 flex items-center justify-between px-2 py-1">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                      {group.province} ({group.districtCount} districts)
                    </span>
                  </div>
                  <button
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      handleSelect(group.province);
                    }}
                    className="mb-2 flex w-full items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-left text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                  >
                    <span>All stops in {group.province}</span>
                    <span className="text-[11px] text-emerald-700">Province</span>
                  </button>
                  <div className="space-y-2">
                    {group.districtGroups.map((districtGroup) => (
                      <div key={`${group.province}-${districtGroup.city}`} className="rounded-xl border border-border/60 bg-background/80 p-2">
                        <div className="mb-1 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-600">
                          {districtGroup.city} District
                        </div>
                        <div className="space-y-1">
                          {districtGroup.primaryStation && (
                            <button
                              key={`${districtGroup.primaryStation.province}-${districtGroup.primaryStation.city}-${districtGroup.primaryStation.name}`}
                              type="button"
                              onMouseDown={(event) => {
                                event.preventDefault();
                                handleSelect(districtGroup.primaryStation.name);
                              }}
                              className="flex w-full flex-col gap-1 rounded-lg border border-border/60 bg-white px-3 py-2 text-left shadow-sm hover:border-orange-200 hover:bg-orange-50"
                            >
                              <span className="text-xs font-semibold text-foreground">{districtGroup.primaryStation.name}</span>
                              <span className="text-[11px] text-muted-foreground">Main terminal</span>
                            </button>
                          )}
                          {districtGroup.stops.filter((station) => station.id !== districtGroup.primaryStation?.id).map((station) => (
                            <button
                              key={`${station.province}-${station.city}-${station.name}`}
                              type="button"
                              onMouseDown={(event) => {
                                event.preventDefault();
                                handleSelect(station.name);
                              }}
                              className="flex w-full flex-col gap-1 rounded-lg border border-transparent px-3 py-2 text-left hover:border-border hover:bg-muted/40"
                            >
                              <span className="text-xs text-foreground">{station.name}</span>
                              <span className="text-[11px] text-muted-foreground">{station.city} • {station.province}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="px-3 py-4 text-sm text-muted-foreground">
                No province, district or bus stop matches your search.
              </div>
            )}
          </div>
        </div>
      )}
      <div className="sr-only" aria-live="polite">
        {groupedOptions.reduce((count, group) => count + group.stations.length, 0)} suggestions available.
      </div>
    </div>
  );
}

function BookingDialog({
  route,
  travelDate,
  onClose,
}: {
  route: BusRoute;
  travelDate: string;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [seats, setSeats] = useState(1);
  const [date, setDate] = useState(travelDate || today());
  const [paymentMethod, setPaymentMethod] = useState<
    "mtn_momo" | "airtel_money" | "cash_on_board"
  >("mtn_momo");

  const book = useServerFn(createBooking);
  const mutation = useMutation({
    mutationFn: () =>
      book({
        data: {
          routeId: route.id,
          passengerName: name,
          phone,
          travelDate: date,
          seats,
          paymentMethod,
        },
      }),
  });

  const ticket = mutation.data;

  useEffect(() => {
    if (!ticket) return;
    const width = 1200;
    const height = 760;
    const padding = 64;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 52px Inter, system-ui, sans-serif";
    ctx.fillText("TicketConnect Ticket", padding, 100);

    ctx.fillStyle = "#334155";
    ctx.font = "500 34px Inter, system-ui, sans-serif";
    ctx.fillText(`Code: ${ticket.ticket_code}`, padding, 200);
    ctx.fillText(`Passenger: ${ticket.passenger_name}`, padding, 270);
    ctx.fillText(`Trips: ${route.origin} → ${route.destination}`, padding, 340);
    ctx.fillText(`Date: ${ticket.travel_date}`, padding, 410);
    ctx.fillText(`Seats: ${ticket.seats}`, padding, 480);
    ctx.fillText(`Total: ${formatRwf(ticket.amount_rwf)}`, padding, 550);
    ctx.fillStyle = "#0f766e";
    ctx.font = "700 32px Inter, system-ui, sans-serif";
    ctx.fillText(`Payment: ${ticket.payment_method.replace(/_/g, " ")}`, padding, 630);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "400 24px Inter, system-ui, sans-serif";
    ctx.fillText("Keep this ticket code and show it to the conductor.", padding, 700);

    const fileName = `ticket-${ticket.ticket_code}-${new Date().toISOString().replace(/[:.]/g, "-")}.png`;
    const url = URL.createObjectURL(new Blob([canvas.toDataURL("image/png")], { type: "image/png" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [ticket, route, formatRwf]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
      onClick={onClose}
    >
      <div
        className="card-soft max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {ticket ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto size-12 text-primary" />
            <h2 className="mt-3 text-2xl font-bold">Booking confirmed</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Keep this ticket code and show it to the conductor.
            </p>
            <p className="mt-4 rounded-xl bg-secondary px-4 py-3 font-display text-2xl font-extrabold tracking-widest">
              {ticket.ticket_code}
            </p>
            <p className="mt-3 text-sm">
              {route.origin} → {route.destination} · {ticket.travel_date} · {ticket.seats} seat(s) · {formatRwf(ticket.amount_rwf)}
            </p>
            <Button className="mt-5 w-full" onClick={onClose}>
              Done
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              mutation.mutate();
            }}
          >
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Ticket className="size-5 text-primary" />
              {route.origin} → {route.destination}
            </h2>
            <p className="mt-1 text-sm font-medium text-emerald-700">
              {route.operator} · departs {route.departure_time} · {formatRwf(route.price_rwf)} per seat
            </p>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                <Label htmlFor="travel-payment">Payment method</Label>
                <select
                  id="travel-payment"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value as "mtn_momo" | "airtel_money" | "cash_on_board")
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="mtn_momo">Pay now with MTN MoMo</option>
                  <option value="airtel_money">Pay now with Airtel Money</option>
                  <option value="cash_on_board">Reserve and pay on board</option>
                </select>
                <p className="mt-2 text-sm text-muted-foreground">
                  Choose how you want to complete your booking.
                </p>
              </div>
              <div>
                <Label htmlFor="travel-name">Full name</Label>
                <Input
                  id="travel-name"
                  value={name}
                  required
                  minLength={2}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5"
                  placeholder="Uwase Aline"
                />
              </div>
              <div>
                <Label htmlFor="travel-phone">Phone number</Label>
                <Input
                  id="travel-phone"
                  value={phone}
                  required
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5"
                  placeholder="0788 123 456"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="travel-seats">Seats</Label>
                  <Input
                    id="travel-seats"
                    type="number"
                    min={1}
                    max={10}
                    value={seats}
                    onChange={(e) => setSeats(Number(e.target.value))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="travel-date">Travel date</Label>
                  <Input
                    id="travel-date"
                    type="date"
                    min={today()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
              </div>
            </div>

            <p className="mt-4 flex items-center justify-between rounded-xl bg-secondary px-4 py-3 text-sm font-semibold">
              <span>Total</span>
              <span>{formatRwf(route.price_rwf * (seats || 1))}</span>
            </p>

            {mutation.isError && (
              <p className="mt-3 text-sm text-destructive">{(mutation.error as Error).message}</p>
            )}

            <div className="mt-5 flex gap-3">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={mutation.isPending}>
                {mutation.isPending ? "Booking…" : "Confirm booking"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

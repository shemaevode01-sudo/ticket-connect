import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Ticket,
} from "lucide-react";

import heroBus from "@/assets/hero-bus.jpg";
import { AdSlideshow } from "@/components/AdSlideshow";
import { SiteFooter, SiteHeader, formatRwf } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createBooking,
  listRoutes,
  listStations,
  listAgencies,
  listAgencyRoutes,
} from "@/lib/booking.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TicketConnect — Buy or reserve bus tickets online" },
      {
        name: "description",
        content:
          "Book intercity bus tickets in Rwanda in under a minute. Choose your trip, pay with MoMo or on board, and get a ticket code. No account needed.",
      },
      { property: "og:title", content: "TicketConnect — Buy or reserve bus tickets online" },
      {
        property: "og:description",
        content:
          "Book intercity bus tickets in Rwanda in under a minute. No account needed.",
      },
    ],
  }),
  component: Index,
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
};

type Station = { id: string; name: string; city: string; province: string; kind: "main" | "stop" };
const fallbackStations: Station[] = [
  { id: "1", name: "Nyabugogo Taxi Park", city: "Nyarugenge", province: "Kigali City", kind: "main" },
  { id: "2", name: "Downtown Kigali Bus Park", city: "Nyarugenge", province: "Kigali City", kind: "stop" },
  { id: "3", name: "Nyamirambo Bus Terminal", city: "Nyarugenge", province: "Kigali City", kind: "stop" },
  { id: "4", name: "Matimba Bus Stop", city: "Nyarugenge", province: "Kigali City", kind: "stop" },
  { id: "5", name: "Kimisagara Stop", city: "Nyarugenge", province: "Kigali City", kind: "stop" },
  { id: "6", name: "Remera Bus Terminal", city: "Gasabo", province: "Kigali City", kind: "main" },
  { id: "7", name: "Kimironko Bus Terminal", city: "Gasabo", province: "Kigali City", kind: "stop" },
  { id: "8", name: "Kacyiru Bus Transit Center", city: "Gasabo", province: "Kigali City", kind: "stop" },
  { id: "9", name: "Nyacyonga Terminal", city: "Gasabo", province: "Kigali City", kind: "stop" },
  { id: "10", name: "Kabuga Taxi Park", city: "Gasabo", province: "Kigali City", kind: "stop" },
  { id: "11", name: "Gatsata Stop", city: "Gasabo", province: "Kigali City", kind: "stop" },
  { id: "12", name: "Kagugu Stop", city: "Gasabo", province: "Kigali City", kind: "stop" },
  { id: "13", name: "Kicukiro Centre Bus Stop", city: "Kicukiro", province: "Kigali City", kind: "main" },
  { id: "14", name: "Nyanza-Kicukiro Bus Park", city: "Kicukiro", province: "Kigali City", kind: "stop" },
  { id: "15", name: "Masaka Bus Terminal", city: "Kicukiro", province: "Kigali City", kind: "stop" },
  { id: "16", name: "Gahanga Bus Stop", city: "Kicukiro", province: "Kigali City", kind: "stop" },
  { id: "17", name: "Kanombe Stop", city: "Kicukiro", province: "Kigali City", kind: "stop" },
  { id: "18", name: "Rubirizi Stop", city: "Kicukiro", province: "Kigali City", kind: "stop" },
  { id: "19", name: "Muhanga Bus Terminal", city: "Muhanga", province: "Southern", kind: "main" },
  { id: "20", name: "Rugeramigozi Stop", city: "Muhanga", province: "Southern", kind: "stop" },
  { id: "21", name: "Shia Stop", city: "Muhanga", province: "Southern", kind: "stop" },
  { id: "22", name: "Nyabinoni Stop", city: "Muhanga", province: "Southern", kind: "stop" },
  { id: "23", name: "Huye Bus Terminal", city: "Huye", province: "Southern", kind: "main" },
  { id: "24", name: "Mukoni Junction Stop", city: "Huye", province: "Southern", kind: "stop" },
  { id: "25", name: "Tumba Stop", city: "Huye", province: "Southern", kind: "stop" },
  { id: "26", name: "Rango Stop", city: "Huye", province: "Southern", kind: "stop" },
  { id: "27", name: "Ruhango Bus Terminal", city: "Ruhango", province: "Southern", kind: "main" },
  { id: "28", name: "Buhanda Stop", city: "Ruhango", province: "Southern", kind: "stop" },
  { id: "29", name: "Kinazi Stop", city: "Ruhango", province: "Southern", kind: "stop" },
  { id: "30", name: "Nyanza Town Bus Park", city: "Nyanza", province: "Southern", kind: "main" },
  { id: "31", name: "Gatagara Stop", city: "Nyanza", province: "Southern", kind: "stop" },
  { id: "32", name: "Kigeme Stop", city: "Nyanza", province: "Southern", kind: "stop" },
  { id: "33", name: "Nyamagabe Bus Terminal", city: "Nyamagabe", province: "Southern", kind: "main" },
  { id: "34", name: "Gasarenda Stop", city: "Nyamagabe", province: "Southern", kind: "stop" },
  { id: "35", name: "Kitabi Stop", city: "Nyamagabe", province: "Southern", kind: "stop" },
  { id: "36", name: "Kamonyi Town Stop", city: "Kamonyi", province: "Southern", kind: "main" },
  { id: "37", name: "Ruyenzi Stop", city: "Kamonyi", province: "Southern", kind: "stop" },
  { id: "38", name: "Bishenyi Market Stop", city: "Kamonyi", province: "Southern", kind: "stop" },
  { id: "39", name: "Kibeho Bus Terminal", city: "Nyaruguru", province: "Southern", kind: "main" },
  { id: "40", name: "Nyaruguru Bus Terminal", city: "Nyaruguru", province: "Southern", kind: "stop" },
  { id: "41", name: "Ndago Stop", city: "Nyaruguru", province: "Southern", kind: "stop" },
  { id: "42", name: "Gisagara Town Stop", city: "Gisagara", province: "Southern", kind: "main" },
  { id: "43", name: "Ndora Stop", city: "Gisagara", province: "Southern", kind: "stop" },
  { id: "44", name: "Musha Stop", city: "Gisagara", province: "Southern", kind: "stop" },
  { id: "45", name: "Gisenyi Bus Station", city: "Rubavu", province: "Western", kind: "main" },
  { id: "46", name: "Mahoko Bus Stop", city: "Rubavu", province: "Western", kind: "stop" },
  { id: "47", name: "Gatega Taxi Park", city: "Rubavu", province: "Western", kind: "stop" },
  { id: "48", name: "Pfunda Stop", city: "Rubavu", province: "Western", kind: "stop" },
  { id: "49", name: "Kabari Stop", city: "Rubavu", province: "Western", kind: "stop" },
  { id: "50", name: "Rusizi Bus Station", city: "Rusizi", province: "Western", kind: "main" },
  { id: "51", name: "Bugarama Bus Stop", city: "Rusizi", province: "Western", kind: "stop" },
  { id: "52", name: "Ruhwa Border Stop", city: "Rusizi", province: "Western", kind: "stop" },
  { id: "53", name: "Mibirizi Stop", city: "Rusizi", province: "Western", kind: "stop" },
  { id: "54", name: "Gihundwe Stop", city: "Rusizi", province: "Western", kind: "stop" },
  { id: "55", name: "Karongi Bus Station", city: "Karongi", province: "Western", kind: "main" },
  { id: "56", name: "Rubengera Junction Stop", city: "Karongi", province: "Western", kind: "stop" },
  { id: "57", name: "Gishyita Stop", city: "Karongi", province: "Western", kind: "stop" },
  { id: "58", name: "Birambo Stop", city: "Karongi", province: "Western", kind: "stop" },
  { id: "59", name: "Mukamira Taxi Park", city: "Nyabihu", province: "Western", kind: "main" },
  { id: "60", name: "Byangabo Bus Stop", city: "Nyabihu", province: "Western", kind: "stop" },
  { id: "61", name: "Jenda Stop", city: "Nyabihu", province: "Western", kind: "stop" },
  { id: "62", name: "Rambura Stop", city: "Nyabihu", province: "Western", kind: "stop" },
  { id: "63", name: "Nyamasheke Town Stop", city: "Nyamasheke", province: "Western", kind: "main" },
  { id: "64", name: "Kanjongo Bus Stop", city: "Nyamasheke", province: "Western", kind: "stop" },
  { id: "65", name: "Tyazo Stop", city: "Nyamasheke", province: "Western", kind: "stop" },
  { id: "66", name: "Ntendezi Junction Terminal", city: "Nyamasheke", province: "Western", kind: "stop" },
  { id: "67", name: "Ngororero Town Park", city: "Ngororero", province: "Western", kind: "main" },
  { id: "68", name: "Kabaya Bus Stop", city: "Ngororero", province: "Western", kind: "stop" },
  { id: "69", name: "Buringa Stop", city: "Ngororero", province: "Western", kind: "stop" },
  { id: "70", name: "Gatumba Stop", city: "Ngororero", province: "Western", kind: "stop" },
  { id: "71", name: "Rutsiro Town Stop", city: "Rutsiro", province: "Western", kind: "main" },
  { id: "72", name: "Gakeri Stop", city: "Rutsiro", province: "Western", kind: "stop" },
  { id: "73", name: "Murunda Stop", city: "Rutsiro", province: "Western", kind: "stop" },
  { id: "74", name: "Kivumu Stop", city: "Rutsiro", province: "Western", kind: "stop" },
  { id: "75", name: "Rwamagana Bus Park", city: "Rwamagana", province: "Eastern", kind: "main" },
  { id: "76", name: "Karenge Stop", city: "Rwamagana", province: "Eastern", kind: "stop" },
  { id: "77", name: "Nzige Stop", city: "Rwamagana", province: "Eastern", kind: "stop" },
  { id: "78", name: "Nyagasambu Stop", city: "Rwamagana", province: "Eastern", kind: "stop" },
  { id: "79", name: "Kayonza Bus Terminal", city: "Kayonza", province: "Eastern", kind: "main" },
  { id: "80", name: "Mukarange Stop", city: "Kayonza", province: "Eastern", kind: "stop" },
  { id: "81", name: "Kabarondo Bus Stop", city: "Kayonza", province: "Eastern", kind: "stop" },
  { id: "82", name: "Nyagatare Bus Terminal", city: "Nyagatare", province: "Eastern", kind: "main" },
  { id: "83", name: "Ryabega Junction Stop", city: "Nyagatare", province: "Eastern", kind: "stop" },
  { id: "84", name: "Matimba Stop", city: "Nyagatare", province: "Eastern", kind: "stop" },
  { id: "85", name: "Karangazi Stop", city: "Nyagatare", province: "Eastern", kind: "stop" },
  { id: "86", name: "Ngoma Bus Terminal", city: "Ngoma", province: "Eastern", kind: "main" },
  { id: "87", name: "Kibungo Stop", city: "Ngoma", province: "Eastern", kind: "stop" },
  { id: "88", name: "Zaza Stop", city: "Ngoma", province: "Eastern", kind: "stop" },
  { id: "89", name: "Nyamata Bus Park", city: "Bugesera", province: "Eastern", kind: "main" },
  { id: "90", name: "Ruhuha Stop", city: "Bugesera", province: "Eastern", kind: "stop" },
  { id: "91", name: "Gashora Stop", city: "Bugesera", province: "Eastern", kind: "stop" },
  { id: "92", name: "Kirehe Town Stop", city: "Kirehe", province: "Eastern", kind: "main" },
  { id: "93", name: "Rusumo Border Post Stop", city: "Kirehe", province: "Eastern", kind: "stop" },
  { id: "94", name: "Nyakarambi Stop", city: "Kirehe", province: "Eastern", kind: "stop" },
  { id: "95", name: "Kabarore Bus Stop", city: "Gatsibo", province: "Eastern", kind: "main" },
  { id: "96", name: "Ngarama Stop", city: "Gatsibo", province: "Eastern", kind: "stop" },
  { id: "97", name: "Kiramuruzi Stop", city: "Gatsibo", province: "Eastern", kind: "stop" },
  { id: "98", name: "Musanze Bus Terminal", city: "Musanze", province: "Northern", kind: "main" },
  { id: "99", name: "Muhoza Stop", city: "Musanze", province: "Northern", kind: "stop" },
  { id: "100", name: "Nkotsi Stop", city: "Musanze", province: "Northern", kind: "stop" },
  { id: "101", name: "Shingiro Stop", city: "Musanze", province: "Northern", kind: "stop" },
  { id: "102", name: "Gicumbi Bus Terminal", city: "Gicumbi", province: "Northern", kind: "main" },
  { id: "103", name: "Mulindi Stop", city: "Gicumbi", province: "Northern", kind: "stop" },
  { id: "104", name: "Manyagiro Stop", city: "Gicumbi", province: "Northern", kind: "stop" },
  { id: "105", name: "Kinihira Stop", city: "Rulindo", province: "Northern", kind: "main" },
  { id: "106", name: "Base Junction Bus Stop", city: "Rulindo", province: "Northern", kind: "stop" },
  { id: "107", name: "Shyorongi Stop", city: "Rulindo", province: "Northern", kind: "stop" },
  { id: "108", name: "Kirambo Stop", city: "Burera", province: "Northern", kind: "main" },
  { id: "109", name: "Cyeru Stop", city: "Burera", province: "Northern", kind: "stop" },
  { id: "110", name: "Cyanika Border Stop", city: "Burera", province: "Northern", kind: "stop" },
  { id: "111", name: "Gakenke Town Stop", city: "Gakenke", province: "Northern", kind: "main" },
  { id: "112", name: "Rushashi Stop", city: "Gakenke", province: "Northern", kind: "stop" },
  { id: "113", name: "Nemba Stop", city: "Gakenke", province: "Northern", kind: "stop" },
];
type Agency = { id: string; name: string; phone: string | null; destinations: string[]; created_at: string };
type Route = {
  id: string;
  operator: string;
  origin: string;
  destination: string;
  travel_date?: string;
  departure_time: string;
  arrival_time: string;
  price_rwf: number;
  total_seats: number;
  active: boolean;
  show_on_home?: boolean;
};

const today = () => new Date().toISOString().slice(0, 10);

function Index() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [travelTime, setTravelTime] = useState("");
  const [selected, setSelected] = useState<BusRoute | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const routeFn = useServerFn(listRoutes);
  const stationFn = useServerFn(listStations);

  const { data: routes = [] as BusRoute[], isLoading } = useQuery<BusRoute[]>({
    queryKey: ["bus-routes"],
    queryFn: async () => (await routeFn({})) as unknown as BusRoute[],
  });

  const { data: stations = [] as Station[] } = useQuery<Station[]>({
    queryKey: ["bus-stations"],
    queryFn: async () => (await stationFn({})) as unknown as Station[],
  });

  const stationList: Station[] = [
    ...fallbackStations,
    ...stations.filter(
      (station) => !fallbackStations.some((fallback) => fallback.province === station.province && fallback.city === station.city && fallback.name === station.name),
    ),
  ];
  const provinces = [...new Set(stationList.map((s) => s.province))];
  const citiesByProvince = provinces.reduce<Record<string, string[]>>((acc, province) => {
    acc[province] = stationList.filter((s) => s.province === province).map((s) => s.city);
    return acc;
  }, {} as Record<string, string[]>);
  const provinceOrder = ["Kigali City", "Southern", "Western", "Eastern", "Northern"];
  const orderedProvinces = [...provinceOrder.filter((province) => provinces.includes(province)), ...provinces.filter((province) => !provinceOrder.includes(province))];

  const hasSelection = Boolean(origin && destination);
  const searched = hasSubmitted ? hasSelection : hasSelection;
  const normalizeLocationValue = (value: string) =>
    value.toLowerCase().trim().replace(/\s+/g, " ");

  const locationIndex = stationList.reduce<Map<string, { province: string; city: string; name: string }>>(
    (acc, station) => {
      [station.province, station.city, station.name].forEach((value) => {
        acc.set(normalizeLocationValue(value), { province: station.province, city: station.city, name: station.name });
      });
      return acc;
    },
    new Map<string, { province: string; city: string; name: string }>(),
  );

  const normalizeLocationToken = (value: string) =>
    normalizeLocationValue(value)
      .replace(/\b(bus|taxi|park|terminal|station|stop|junction|town|center|centre|post|point|road)\b/g, "")
      .replace(/\s+/g, " ")
      .trim();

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

  const filtered = routes.filter((r) => {
    const routeDate = (r.travel_date ?? "").slice(0, 10);
    const matchesDate = !travelDate || routeDate === travelDate;
    const matchesRoute =
      matchesSelection(r.origin, origin) && matchesSelection(r.destination, destination) && matchesDate;

    if (!travelTime) return matchesRoute;
    return matchesRoute && r.departure_time >= travelTime;
  });

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <section className="relative">
        <img
          src={heroBus}
          alt="Intercity bus travelling through the green hills of Rwanda"
          width={1600}
          height={900}
          className="h-105 w-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="absolute inset-0 flex items-center">
          <div className="mx-auto w-full max-w-6xl px-4">
            <h1 className="max-w-2xl font-display text-4xl font-extrabold text-primary-foreground sm:text-5xl">
              Buy or reserve your bus ticket in one minute
            </h1>
            <p className="mt-4 max-w-xl text-lg text-primary-foreground/85">
              Travel anywhere in Rwanda without queuing at the bus park. No account, no
              password — just your name and phone number.
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto -mt-12 w-full max-w-6xl flex-1 px-4 pb-16">
        <div className="card-soft relative z-10 rounded-2xl border border-border bg-card p-5">
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <Label htmlFor="from">From</Label>
              <StationSelect
                id="from"
                value={origin}
                onChange={(value) => {
                  setOrigin(value);
                  setHasSubmitted(Boolean(destination));
                }}
                stations={stationList}
                provinces={orderedProvinces}
                placeholder="Choose your starting region or station"
              />
            </div>
            <div>
              <Label htmlFor="to">To</Label>
              <StationSelect
                id="to"
                value={destination}
                onChange={(value) => {
                  setDestination(value);
                  setHasSubmitted(Boolean(origin));
                }}
                stations={stationList}
                provinces={orderedProvinces}
                placeholder="Choose your destination region or station"
              />
            </div>
            <div>
              <Label htmlFor="date">Travel date</Label>
              <Input
                id="date"
                type="date"
                min={today()}
                value={travelDate}
                onChange={(e) => {
                  setTravelDate(e.target.value);
                  setHasSubmitted(false);
                }}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="time">Travel time</Label>
              <Input
                id="time"
                type="time"
                value={travelTime}
                onChange={(e) => {
                  setTravelTime(e.target.value);
                  setHasSubmitted(false);
                }}
                className="mt-1.5"
              />
            </div>
            <div className="md:col-span-4">
              <Button
                type="button"
                className="mt-1 w-full sm:w-auto"
                onClick={() => {
                  if (origin && destination) {
                    setHasSubmitted(true);
                  }
                }}
              >
                Search trips
              </Button>
            </div>
          </div>
        </div>

        {searched && (
          <>
            <h2 className="mt-10 text-2xl font-bold">
              Trips from {origin} to {destination}
              {travelDate ? ` on ${travelDate}` : ""}
              {travelTime ? ` at ${travelTime}` : ""}
            </h2>
            {isLoading && <p className="mt-4 text-muted-foreground">Loading trips…</p>}
            {!isLoading && filtered.length === 0 && (
              <p className="mt-4 text-muted-foreground">
                No trip on that route yet. Try another station.
              </p>
            )}

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {filtered.map((r) => (
            <article
              key={r.id}
              className="card-soft flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 font-display text-lg font-bold">
                    <MapPin className="size-4 text-primary" />
                    {r.origin} → {r.destination}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{r.operator}</p>
                </div>
                <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-accent-foreground">
                  {formatRwf(r.price_rwf)}
                </span>
              </div>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="size-4" />
                Departs {r.departure_time} · arrives {r.arrival_time}
              </p>
              <Button className="w-full" onClick={() => setSelected(r as BusRoute)}>
                Take a seat
                <ArrowRight className="size-4" />
              </Button>
            </article>
              ))}
            </div>
          </>
        )}

        <FeaturedRoutesPanel onBookRoute={(route) => setSelected(route as BusRoute)} />

        <section className="mt-14 grid gap-6 sm:grid-cols-3">
          <HowStep n="1" title="Pick your trip" text="Choose the town you travel from and to." />
          <HowStep n="2" title="Enter your details" text="Just your name, phone and number of seats." />
          <HowStep n="3" title="Get your ticket code" text="Show the code to the bus conductor." />
        </section>

        <AdSlideshow />
      </main>

      {selected && (
        <BookingDialog
          route={selected}
          travelDate={travelDate}
          onClose={() => setSelected(null)}
        />
      )}

      <SiteFooter />
    </div>
  );
}

function HowStep({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-secondary/40 p-5">
      <span className="flex size-8 items-center justify-center rounded-full bg-primary font-display font-bold text-primary-foreground">
        {n}
      </span>
      <h3 className="mt-3 text-lg font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{text}</p>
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
        <span className={value ? "text-foreground" : "text-muted-foreground"}>
          {value || placeholder}
        </span>
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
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

function FeaturedRoutesPanel({ onBookRoute }: { onBookRoute: (route: Route) => void }) {
  const routeFn = useServerFn(listAgencyRoutes);
  const { data: routes = [] as Route[], isLoading } = useQuery<Route[]>({
    queryKey: ["featured-routes"],
    queryFn: async () => (await routeFn({})) as unknown as Route[],
  });

  const featuredRoutes = routes
    .filter((route) => {
      if (!route.show_on_home || !route.active) return false;

      const travelDate = (route.travel_date ?? today()).slice(0, 10);
      const [year, month, day] = travelDate.split("-").map(Number);
      const [hour, minute] = route.departure_time.split(":").map(Number);
      const departureAt = new Date(year, month - 1, day, hour, minute, 0, 0);

      return departureAt >= new Date();
    })
    .sort((a, b) => a.departure_time.localeCompare(b.departure_time))
    .slice(0, 6);

  return (
    <section className="mt-14 card-soft rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">Featured travels</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Routes the admin has chosen to highlight on the home page.
          </p>
        </div>
        <Link to="/travels" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          View all travels
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {isLoading && <p className="mt-5 text-sm text-muted-foreground">Loading featured travels…</p>}
      {!isLoading && featuredRoutes.length === 0 && (
        <p className="mt-5 text-sm text-muted-foreground">
          No featured routes have been added yet. Once the admin marks a route as “Show on home page”, it will appear here.
        </p>
      )}

      {!isLoading && featuredRoutes.length > 0 && (
        <div className="mt-5 grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
          {featuredRoutes.map((route) => (
            <article key={route.id} className="rounded-2xl border border-border bg-secondary/40 p-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-sm">{route.operator}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {route.origin} → {route.destination}
                  </p>
                </div>
                <span className="rounded-full bg-primary px-2 py-1 text-xs font-semibold text-primary-foreground">
                  {route.departure_time}
                </span>
              </div>
              <div className="mt-2 text-sm text-muted-foreground">
                {route.travel_date ?? today()} • {formatRwf(route.price_rwf)} • {route.total_seats} seats
              </div>
              <Button className="mt-3 w-full text-sm py-2" onClick={() => onBookRoute(route)}>
                Take a seat
              </Button>
            </article>
          ))}
        </div>
      )}
    </section>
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
    ctx.fillText(
      `Generated: ${new Date().toLocaleString()}`,
      padding,
      height - 40,
    );

    canvas.toBlob((blob) => {
      if (!blob) return;
      const fileName = `ticket-${ticket.ticket_code}-${new Date()
        .toISOString()
        .replace(/[:.]/g, "-")}.png`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, "image/png");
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
              {route.origin} → {route.destination} · {ticket.travel_date} ·{" "}
              {ticket.seats} seat(s) · {formatRwf(ticket.amount_rwf)}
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
              {route.operator} · departs {route.departure_time} ·{" "}
              {formatRwf(route.price_rwf)} per seat
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <Label htmlFor="name">Full name</Label>
                <Input
                  id="name"
                  value={name}
                  required
                  minLength={2}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5"
                  placeholder="Uwase Aline"
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone number</Label>
                <Input
                  id="phone"
                  value={phone}
                  required
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5"
                  placeholder="0788 123 456"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="seats">Seats</Label>
                  <Input
                    id="seats"
                    type="number"
                    min={1}
                    max={10}
                    value={seats}
                    onChange={(e) => setSeats(Number(e.target.value))}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="bdate">Travel date</Label>
                  <Input
                    id="bdate"
                    type="date"
                    min={today()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="mt-1.5"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="pay">Payment</Label>
                <select
                  id="pay"
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(
                      e.target.value as "mtn_momo" | "airtel_money" | "cash_on_board",
                    )
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  <option value="mtn_momo">Buy now with MTN MoMo</option>
                  <option value="airtel_money">Buy now with Airtel Money</option>
                  <option value="cash_on_board">Reserve and pay on board</option>
                </select>
              </div>
            </div>

            <p className="mt-4 flex items-center justify-between rounded-xl bg-secondary px-4 py-3 text-sm font-semibold">
              <span>Total</span>
              <span>{formatRwf(route.price_rwf * (seats || 1))}</span>
            </p>

            {mutation.isError && (
              <p className="mt-3 text-sm text-destructive">
                {(mutation.error as Error).message}
              </p>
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

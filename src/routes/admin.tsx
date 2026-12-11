import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { BadgeCheck, ChevronDown, ImagePlus, Link2, Lock, RefreshCw, Sparkles, Trash2, Upload } from "lucide-react";

import { SiteFooter, SiteHeader, formatRwf } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  adminListAdverts,
  createAdvert,
  createAgency,
  createRoute,
  deleteAdvert,
  deleteAgency,
  deleteBooking,
  deleteRoute,
  updateAdvert,
  updateAgency,
  updateRoute,
  getAdminData,
  listAgencyRoutes,
  listAgencies,
  setAdvertActive,
  setBookingStatus,
  updateRoutePrice,
} from "@/lib/booking.functions";
import { fallbackStations, type Station } from "@/lib/stations";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin panel — TicketConnect" },
      {
        name: "description",
        content: "Staff area: bookings, transactions and advertisement management.",
      },
      { property: "og:title", content: "Admin panel — TicketConnect" },
      {
        property: "og:description",
        content: "Staff area: bookings, transactions and advertisement management.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

type Creds = { username: string; password: string };

function AdminPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [creds, setCreds] = useState<Creds | null>(null);
  const [tab, setTab] = useState<"bookings" | "agencies" | "adverts">("bookings");

  const load = useServerFn(getAdminData);
  const update = useServerFn(setBookingStatus);
  const deleteBookingFn = useServerFn(deleteBooking);

  const dataQuery = useMutation({
    mutationFn: (c: Creds) => load({ data: c }),
    onSuccess: (_d, c) => setCreds(c),
  });

  const statusMutation = useMutation({
    mutationFn: (vars: { bookingId: string; status: "reserved" | "paid" | "cancelled" }) =>
      update({ data: { ...(creds as Creds), ...vars } }),
    onSuccess: () => creds && dataQuery.mutate(creds),
  });

  const deleteBookingMutation = useMutation({
    mutationFn: (bookingId: string) =>
      deleteBookingFn({ data: { ...(creds as Creds), bookingId } }),
    onSuccess: () => creds && dataQuery.mutate(creds),
  });

  const result = dataQuery.data;

  if (!result || !creds) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
          <h1 className="font-display text-3xl font-bold">Admin panel</h1>
          <p className="mt-2 text-muted-foreground">Sign in with your staff credentials.</p>
          <form
            className="card-soft mt-8 max-w-sm rounded-2xl border border-border bg-card p-6"
            onSubmit={(e) => {
              e.preventDefault();
              dataQuery.mutate({ username, password });
            }}
          >
            <Lock className="size-5 text-primary" />
            <Label htmlFor="user" className="mt-4 block">
              Username
            </Label>
            <Input
              id="user"
              value={username}
              autoComplete="username"
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5"
            />
            <Label htmlFor="pass" className="mt-4 block">
              Password
            </Label>
            <Input
              id="pass"
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5"
            />
            <Button type="submit" className="mt-4 w-full" disabled={dataQuery.isPending}>
              {dataQuery.isPending ? "Checking..." : "Sign in"}
            </Button>
            {dataQuery.isError && (
              <p className="mt-3 text-sm text-destructive">
                {(dataQuery.error as Error).message}
              </p>
            )}
          </form>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-bold">Admin panel</h1>
          <Button
            variant="ghost"
            onClick={() => {
              setCreds(null);
              dataQuery.reset();
              setPassword("");
            }}
          >
            Sign out
          </Button>
        </div>

        <div className="mt-6 flex gap-2">
          {(["bookings", "agencies", "adverts"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                tab === t ? "bg-primary text-primary-foreground" : "bg-secondary"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "bookings" ? (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Total bookings" value={String(result.stats.total)} />
              <Stat label="Seats sold" value={String(result.stats.seats)} />
              <Stat label="Money collected" value={formatRwf(result.stats.revenue)} />
              <Stat label="Awaiting payment" value={String(result.stats.pending)} />
            </div>

            <div className="mt-6 flex justify-end">
              <Button
                variant="outline"
                onClick={() => dataQuery.mutate(creds)}
                disabled={dataQuery.isPending}
              >
                <RefreshCw className="size-4" />
                Refresh
              </Button>
            </div>

            <div className="card-soft mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
              {result.bookings.length === 0 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">No bookings yet.</div>
              ) : (
                <table className="min-w-full text-left text-xs">
                  <thead className="bg-secondary/60 uppercase tracking-[0.18em] text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2">Ticket</th>
                      <th className="px-3 py-2">Passenger</th>
                      <th className="px-3 py-2">Phone</th>
                      <th className="px-3 py-2">Trip</th>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Seats</th>
                      <th className="px-3 py-2">Amount</th>
                      <th className="px-3 py-2">Collected</th>
                      <th className="px-3 py-2">Payment</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.bookings.map((b: {
                      id: string;
                      ticket_code: string;
                      passenger_name: string;
                      phone: string;
                      bus_routes?: { origin: string; destination: string; operator: string; departure_time: string };
                      travel_date: string;
                      seats: number;
                      amount_rwf: number;
                      cancellation_fee_rwf?: number;
                      payment_method: string;
                      status: "reserved" | "paid" | "cancelled";
                    }) => (
                      <tr key={b.id} className="border-t border-border">
                        <td className="px-3 py-2 font-medium text-foreground text-[11px] tracking-tight">{b.ticket_code}</td>
                        <td className="px-3 py-2 text-xs">{b.passenger_name}</td>
                        <td className="px-3 py-2 text-xs">{b.phone}</td>
                        <td className="px-3 py-2">
                          <div className="truncate text-xs">{b.bus_routes?.origin} → {b.bus_routes?.destination}</div>
                          <div className="text-[10px] text-muted-foreground">{b.bus_routes?.operator} · {b.bus_routes?.departure_time}</div>
                        </td>
                        <td className="px-3 py-2 text-xs">{b.travel_date}</td>
                        <td className="px-3 py-2">{b.seats}</td>
                        <td className="px-3 py-2">{formatRwf(b.amount_rwf)}</td>
                        <td className="px-3 py-2">{formatRwf(b.status === "cancelled" ? (b.cancellation_fee_rwf ?? 0) : b.amount_rwf)}</td>
                        <td className="px-3 py-2">{b.payment_method.replace(/_/g, " ")}</td>
                        <td className="px-3 py-2">
                          <select
                            value={b.status}
                            disabled={statusMutation.isPending}
                            onChange={(e) =>
                              statusMutation.mutate({
                                bookingId: b.id,
                                status: e.target.value as "reserved" | "paid" | "cancelled",
                              })
                            }
                            className="rounded-lg border border-input bg-background px-2 py-1 text-[11px]"
                          >
                            <option value="reserved">reserved</option>
                            <option value="paid">paid</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => deleteBookingMutation.mutate(b.id)}
                            disabled={deleteBookingMutation.isPending || statusMutation.isPending}
                            className="text-[11px]"
                          >
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        ) : tab === "agencies" ? (
          <AgencyManager creds={creds} />
        ) : (
          <AdvertsManager creds={creds} />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

const today = () => new Date().toISOString().slice(0, 10);

function AgencyManager({ creds }: { creds: Creds }) {
  const listAgenciesFn = useServerFn(listAgencies);
  const listRoutesFn = useServerFn(listAgencyRoutes);
  const createAgencyFn = useServerFn(createAgency);
  const updateAgencyFn = useServerFn(updateAgency);
  const deleteAgencyFn = useServerFn(deleteAgency);
  const createRouteFn = useServerFn(createRoute);
  const updateRouteFn = useServerFn(updateRoute);
  const deleteRouteFn = useServerFn(deleteRoute);
  const updatePriceFn = useServerFn(updateRoutePrice);

  const {
    data: agencies = [],
    isLoading: agenciesLoading,
    refetch: refetchAgencies,
  } = useQuery({
    queryKey: ["admin-agencies"],
    queryFn: async () => listAgenciesFn({}),
  });

  const {
    data: routes = [],
    isLoading: routesLoading,
    refetch: refetchRoutes,
  } = useQuery({
    queryKey: ["admin-routes"],
    queryFn: async () => listRoutesFn({}),
  });

  const visibleRoutes = (routes as Array<Record<string, unknown>>)
    .filter((route) => {
      const travelDate = String(route.travel_date ?? today()).slice(0, 10);
      const [year, month, day] = travelDate.split("-").map(Number);
      const departureTime = String(route.departure_time ?? "00:00");
      const [hour, minute] = departureTime.split(":").map(Number);
      const departureAt = new Date(year, month - 1, day, hour, minute, 0, 0);
      return departureAt >= new Date();
    })
    .sort((a, b) => {
      const dateA = String(a.travel_date ?? today());
      const dateB = String(b.travel_date ?? today());
      const timeA = String(a.departure_time ?? "00:00");
      const timeB = String(b.departure_time ?? "00:00");
      return `${dateA} ${timeA}`.localeCompare(`${dateB} ${timeB}`);
    });

  const [agencyName, setAgencyName] = useState("");
  const [agencyDescription, setAgencyDescription] = useState("");
  const [agencyPhone, setAgencyPhone] = useState("");
  const [agencyHeadOffice, setAgencyHeadOffice] = useState("");
  const [agencyDestinations, setAgencyDestinations] = useState("");
  const [agencyActive, setAgencyActive] = useState(true);
  const [editingAgencyId, setEditingAgencyId] = useState<string | null>(null);

  const [routeOperator, setRouteOperator] = useState("");
  const [routeOrigin, setRouteOrigin] = useState("");
  const [routeDestination, setRouteDestination] = useState("");
  const [routeTravelDate, setRouteTravelDate] = useState(today());
  const [routeDepartureTime, setRouteDepartureTime] = useState("08:00");
  const [routeArrivalTime, setRouteArrivalTime] = useState("10:00");
  const [routePrice, setRoutePrice] = useState(0);
  const [routeSeats, setRouteSeats] = useState(32);
  const [routeActive, setRouteActive] = useState(true);
  const [routeShowOnHome, setRouteShowOnHome] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState<string | null>(null);

  const [priceRouteId, setPriceRouteId] = useState("");
  const [priceValue, setPriceValue] = useState(0);

  const resetAgencyForm = () => {
    setAgencyName("");
    setAgencyDescription("");
    setAgencyPhone("");
    setAgencyHeadOffice("");
    setAgencyDestinations("");
    setAgencyActive(true);
    setEditingAgencyId(null);
  };

  const resetRouteForm = () => {
    setRouteOperator("");
    setRouteOrigin("");
    setRouteDestination("");
    setRouteTravelDate(today());
    setRouteDepartureTime("08:00");
    setRouteArrivalTime("10:00");
    setRoutePrice(0);
    setRouteSeats(32);
    setRouteActive(true);
    setRouteShowOnHome(false);
    setEditingRouteId(null);
  };

  const createAgencyMutation = useMutation({
    mutationFn: () =>
      createAgencyFn({
        data: {
          ...creds,
          name: agencyName,
          description: agencyDescription,
          phone: agencyPhone,
          headOffice: agencyHeadOffice,
          destinations: agencyDestinations
            .split(",")
            .map((d) => d.trim())
            .filter(Boolean),
          active: agencyActive,
        },
      }),
    onSuccess: () => {
      resetAgencyForm();
      refetchAgencies();
    },
  });

  const updateAgencyMutation = useMutation({
    mutationFn: () =>
      updateAgencyFn({
        data: {
          ...creds,
          agencyId: editingAgencyId as string,
          name: agencyName,
          description: agencyDescription,
          phone: agencyPhone,
          headOffice: agencyHeadOffice,
          destinations: agencyDestinations
            .split(",")
            .map((d) => d.trim())
            .filter(Boolean),
          active: agencyActive,
        },
      }),
    onSuccess: () => {
      resetAgencyForm();
      refetchAgencies();
    },
  });

  const deleteAgencyMutation = useMutation({
    mutationFn: (agencyId: string) =>
      deleteAgencyFn({ data: { ...creds, agencyId } }),
    onSuccess: () => {
      resetAgencyForm();
      refetchAgencies();
    },
  });

  const queryClient = useQueryClient();

  const createRouteMutation = useMutation({
    mutationFn: () =>
      createRouteFn({
        data: {
          ...creds,
          operator: routeOperator,
          origin: routeOrigin,
          destination: routeDestination,
          travelDate: routeTravelDate,
          departureTime: routeDepartureTime,
          arrivalTime: routeArrivalTime,
          priceRwf: routePrice,
          totalSeats: routeSeats,
          active: routeActive,
          showOnHome: routeShowOnHome,
        },
      }),
    onSuccess: () => {
      resetRouteForm();
      refetchRoutes();
      queryClient.invalidateQueries({ queryKey: ["bus-routes"] });
      queryClient.invalidateQueries({ queryKey: ["travel-routes"] });
      queryClient.invalidateQueries({ queryKey: ["featured-routes"] });
      queryClient.invalidateQueries({ queryKey: ["agency-routes"] });
    },
  });

  const updateRouteMutation = useMutation({
    mutationFn: () =>
      updateRouteFn({
        data: {
          ...creds,
          routeId: editingRouteId as string,
          operator: routeOperator || undefined,
          origin: routeOrigin || undefined,
          destination: routeDestination || undefined,
          travelDate: routeTravelDate || undefined,
          departureTime: routeDepartureTime || undefined,
          arrivalTime: routeArrivalTime || undefined,
          priceRwf: routePrice,
          totalSeats: routeSeats,
          active: routeActive,
          showOnHome: routeShowOnHome,
        },
      }),
    onSuccess: () => {
      resetRouteForm();
      refetchRoutes();
      queryClient.invalidateQueries({ queryKey: ["bus-routes"] });
      queryClient.invalidateQueries({ queryKey: ["travel-routes"] });
      queryClient.invalidateQueries({ queryKey: ["featured-routes"] });
      queryClient.invalidateQueries({ queryKey: ["agency-routes"] });
    },
  });

  const deleteRouteMutation = useMutation({
    mutationFn: (routeId: string) => deleteRouteFn({ data: { ...creds, routeId } }),
    onSuccess: () => {
      resetRouteForm();
      refetchRoutes();
      queryClient.invalidateQueries({ queryKey: ["bus-routes"] });
      queryClient.invalidateQueries({ queryKey: ["travel-routes"] });
      queryClient.invalidateQueries({ queryKey: ["featured-routes"] });
      queryClient.invalidateQueries({ queryKey: ["agency-routes"] });
    },
  });

  const updatePriceMutation = useMutation({
    mutationFn: () =>
      updatePriceFn({ data: { ...creds, routeId: priceRouteId, priceRwf: priceValue } }),
    onSuccess: () => refetchRoutes(),
  });

  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <div className="space-y-6">
        <section className="card-soft rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-lg font-bold">{editingAgencyId ? "Edit agency" : "Add new agency"}</h2>
          <Label htmlFor="agency-name" className="mt-4 block">
            Name
          </Label>
          <Input
            id="agency-name"
            value={agencyName}
            onChange={(e) => setAgencyName(e.target.value)}
            className="mt-1.5"
          />
          <Label htmlFor="agency-description" className="mt-4 block">
            Description
          </Label>
          <Textarea
            id="agency-description"
            value={agencyDescription}
            onChange={(e) => setAgencyDescription(e.target.value)}
            rows={3}
            className="mt-1.5"
          />
          <Label htmlFor="agency-phone" className="mt-4 block">
            Phone
          </Label>
          <Input
            id="agency-phone"
            value={agencyPhone}
            onChange={(e) => setAgencyPhone(e.target.value)}
            className="mt-1.5"
          />
          <Label htmlFor="agency-head-office" className="mt-4 block">
            Head office
          </Label>
          <Input
            id="agency-head-office"
            value={agencyHeadOffice}
            onChange={(e) => setAgencyHeadOffice(e.target.value)}
            className="mt-1.5"
          />
          <Label htmlFor="agency-destinations" className="mt-4 block">
            Destinations
          </Label>
          <Input
            id="agency-destinations"
            value={agencyDestinations}
            onChange={(e) => setAgencyDestinations(e.target.value)}
            placeholder="Kigali, Ngororero, Huye"
            className="mt-1.5"
          />
          <div className="mt-4 flex items-center gap-3">
            <input
              id="agency-active"
              type="checkbox"
              checked={agencyActive}
              onChange={(e) => setAgencyActive(e.target.checked)}
              className="h-4 w-4 rounded border-input text-primary"
            />
            <Label htmlFor="agency-active">Active agency</Label>
          </div>
          <div className="mt-5 flex gap-2">
            <Button
              type="button"
              className="flex-1"
              onClick={() => (editingAgencyId ? updateAgencyMutation.mutate() : createAgencyMutation.mutate())}
              disabled={createAgencyMutation.isPending || updateAgencyMutation.isPending || deleteAgencyMutation.isPending}
            >
              {createAgencyMutation.isPending || updateAgencyMutation.isPending
                ? "Saving…"
                : editingAgencyId
                  ? "Save changes"
                  : "Add agency"}
            </Button>
            {editingAgencyId && (
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={resetAgencyForm}
              >
                Cancel
              </Button>
            )}
          </div>
          {(createAgencyMutation.isError || updateAgencyMutation.isError || deleteAgencyMutation.isError) && (
            <p className="mt-3 text-sm text-destructive">
              {(createAgencyMutation.error ?? updateAgencyMutation.error ?? deleteAgencyMutation.error as Error)?.message}
            </p>
          )}
        </section>

        <section className="card-soft rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-lg font-bold">Update route price</h2>
          <Label htmlFor="route-price-select" className="mt-4 block">
            Route
          </Label>
          <select
            id="route-price-select"
            value={priceRouteId}
            onChange={(e) => setPriceRouteId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">Select a route</option>
            {routes.map((route: { id: string; operator: string; origin: string; destination: string; price_rwf: number }) => (
              <option key={route.id} value={route.id}>
                {route.operator}: {route.origin} → {route.destination} @ {formatRwf(route.price_rwf)}
              </option>
            ))}
          </select>
          <Label htmlFor="route-new-price" className="mt-4 block">
            New price (RWF)
          </Label>
          <Input
            id="route-new-price"
            type="number"
            min={0}
            value={priceValue}
            onChange={(e) => setPriceValue(Number(e.target.value))}
            className="mt-1.5"
          />
          <Button
            type="button"
            className="mt-5 w-full"
            onClick={() => updatePriceMutation.mutate()}
            disabled={updatePriceMutation.isPending || !priceRouteId}
          >
            {updatePriceMutation.isPending ? "Updating…" : "Update price"}
          </Button>
          {updatePriceMutation.isError && (
            <p className="mt-3 text-sm text-destructive">
              {(updatePriceMutation.error as Error).message}
            </p>
          )}
        </section>
      </div>

        <div className="space-y-6">
        <section className="card-soft rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold">Active agencies</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add new agencies and check their destinations.
              </p>
            </div>
          </div>

          {agenciesLoading && <p className="mt-4 text-muted-foreground">Loading agencies…</p>}
          <div className="mt-4 space-y-3">
            {agencies.map((agency: { id: string; name: string; head_office: string | null; description: string | null; destinations: string[]; phone: string | null; active?: boolean }) => (
              <div key={agency.id} className="rounded-2xl border border-border bg-secondary/40 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{agency.name}</p>
                    <p className="text-sm text-muted-foreground">{agency.head_office}</p>
                    <p className="mt-1 text-sm">{agency.description}</p>
                    <p className="mt-2 text-sm text-muted-foreground">Destinations: {agency.destinations.join(", ")}</p>
                    {agency.phone && <p className="mt-1 text-sm text-primary">{agency.phone}</p>}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => {
                      setEditingAgencyId(agency.id);
                      setAgencyName(agency.name);
                      setAgencyDescription(agency.description ?? "");
                      setAgencyPhone(agency.phone ?? "");
                      setAgencyHeadOffice(agency.head_office ?? "");
                      setAgencyDestinations(agency.destinations.join(", "));
                      setAgencyActive(agency.active ?? true);
                    }}>
                      Edit
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => deleteAgencyMutation.mutate(agency.id)}>
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            {agencies.length === 0 && !agenciesLoading && (
              <p className="text-muted-foreground">No agencies added yet.</p>
            )}
          </div>
        </section>

        <section className="card-soft rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-lg font-bold">Add a new route</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Create a route for a specific operator, origin and destination with a custom fare. Routes saved here stay in the database and can be tracked from the admin panel and featured on the home page.
          </p>

          <Label htmlFor="route-operator" className="mt-4 block">
            Operator
          </Label>
          <Input
            id="route-operator"
            value={routeOperator}
            onChange={(e) => setRouteOperator(e.target.value)}
            className="mt-1.5"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="route-origin" className="mt-4 block">
                From
              </Label>
              <StationPicker
                id="route-origin"
                value={routeOrigin}
                onChange={setRouteOrigin}
                stations={fallbackStations}
                provinces={["Kigali City", "Southern", "Western", "Eastern", "Northern"]}
                placeholder="Choose origin"
              />
            </div>
            <div>
              <Label htmlFor="route-destination" className="mt-4 block">
                To
              </Label>
              <StationPicker
                id="route-destination"
                value={routeDestination}
                onChange={setRouteDestination}
                stations={fallbackStations}
                provinces={["Kigali City", "Southern", "Western", "Eastern", "Northern"]}
                placeholder="Choose destination"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="route-travel-date" className="mt-4 block">
                Travel date
              </Label>
              <Input
                id="route-travel-date"
                type="date"
                min={today()}
                value={routeTravelDate}
                onChange={(e) => setRouteTravelDate(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="route-departure" className="mt-4 block">
                Departure time
              </Label>
              <Input
                id="route-departure"
                type="time"
                value={routeDepartureTime}
                onChange={(e) => setRouteDepartureTime(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="route-arrival" className="mt-4 block">
                Arrival time
              </Label>
              <Input
                id="route-arrival"
                type="time"
                value={routeArrivalTime}
                onChange={(e) => setRouteArrivalTime(e.target.value)}
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="route-price" className="mt-4 block">
                Price (RWF)
              </Label>
              <Input
                id="route-price"
                type="number"
                min={0}
                value={routePrice}
                onChange={(e) => setRoutePrice(Number(e.target.value))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="route-seats" className="mt-4 block">
                Seats
              </Label>
              <Input
                id="route-seats"
                type="number"
                min={1}
                value={routeSeats}
                onChange={(e) => setRouteSeats(Number(e.target.value))}
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <label className="flex items-center gap-3">
              <input
                id="route-active"
                type="checkbox"
                checked={routeActive}
                onChange={(e) => setRouteActive(e.target.checked)}
                className="h-4 w-4 rounded border-input text-primary"
              />
              <span className="text-sm">Active route</span>
            </label>
            <label className="flex items-center gap-3">
              <input
                id="route-home"
                type="checkbox"
                checked={routeShowOnHome}
                onChange={(e) => setRouteShowOnHome(e.target.checked)}
                className="h-4 w-4 rounded border-input text-primary"
              />
              <span className="text-sm">Show on home page</span>
            </label>
          </div>

          <div className="mt-5 flex gap-2">
            <Button
              type="button"
              className="flex-1"
              onClick={() => (editingRouteId ? updateRouteMutation.mutate() : createRouteMutation.mutate())}
              disabled={createRouteMutation.isPending || updateRouteMutation.isPending || deleteRouteMutation.isPending}
            >
              {createRouteMutation.isPending || updateRouteMutation.isPending
                ? "Saving…"
                : editingRouteId
                  ? "Save changes"
                  : "Add route"}
            </Button>
            {editingRouteId && (
              <Button type="button" variant="outline" className="flex-1" onClick={resetRouteForm}>
                Cancel
              </Button>
            )}
          </div>
          {(createRouteMutation.isError || updateRouteMutation.isError || deleteRouteMutation.isError) && (
            <p className="mt-3 text-sm text-destructive">
              {(createRouteMutation.error ?? updateRouteMutation.error ?? (deleteRouteMutation.error as Error))?.message}
            </p>
          )}
        </section>

      </div>
      </div>

      <section className="card-soft w-full rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold">Tracked routes</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Review every saved route, its price, capacity and whether it is featured on the home page.
            </p>
          </div>
        </div>

        {routesLoading && <p className="mt-4 text-muted-foreground">Loading routes…</p>}
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {visibleRoutes.map((route) => {
            const routeData = route as {
              id: string;
              operator: string;
              origin: string;
              destination: string;
              travel_date: string | null;
              departure_time: string;
              arrival_time: string;
              price_rwf: number;
              total_seats: number;
              active?: boolean;
              show_on_home?: boolean;
            };

            return (
              <div
                key={routeData.id}
                className="group h-full rounded-xl border border-border bg-secondary/20 p-2.5 transition hover:border-primary/40 hover:bg-secondary/30"
              >
                <div className="relative flex flex-col gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold">{routeData.origin} → {routeData.destination}</p>
                      {routeData.show_on_home ? (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-primary">
                          Home page
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground/80">
                      <span>{routeData.operator}</span>
                      <span>•</span>
                      <span>{routeData.travel_date ?? "—"}</span>
                      <span>•</span>
                      <span>{routeData.departure_time} → {routeData.arrival_time}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-semibold">{formatRwf(routeData.price_rwf)}</p>
                      <p className="text-[11px] text-muted-foreground/80">{routeData.total_seats} seats</p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${routeData.active === false ? "bg-muted text-muted-foreground" : "bg-emerald-100 text-emerald-700"}`}>
                      {routeData.active === false ? "Paused" : "Active"}
                    </span>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-xl bg-background/85 opacity-0 transition group-hover:opacity-100">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingRouteId(routeData.id);
                        setRouteOperator(routeData.operator);
                        setRouteOrigin(routeData.origin);
                        setRouteDestination(routeData.destination);
                        setRouteTravelDate(routeData.travel_date ?? today());
                        setRouteDepartureTime(routeData.departure_time);
                        setRouteArrivalTime(routeData.arrival_time);
                        setRoutePrice(routeData.price_rwf);
                        setRouteSeats(routeData.total_seats);
                        setRouteActive(routeData.active ?? true);
                        setRouteShowOnHome(routeData.show_on_home ?? false);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => deleteRouteMutation.mutate(routeData.id)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
          {visibleRoutes.length === 0 && !routesLoading && (
            <p className="mt-4 text-muted-foreground">No active routes saved yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function StationPicker({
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
  const [query, setQuery] = useState(value || "");
  const [open, setOpen] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  const normalizedQuery = query.toLowerCase().trim();
  const groupedOptions = provinces
    .map((province) => {
      const provinceStations = stations.filter((station) => station.province === province);
      const filteredStations = provinceStations.filter((station) => {
        const haystack = `${station.province} ${station.city} ${station.name}`.toLowerCase();
        return !normalizedQuery || haystack.includes(normalizedQuery);
      });

      const districtGroups = Array.from(new Set(filteredStations.map((station) => station.city))).map((city) => {
        const stops = filteredStations.filter((station) => station.city === city);
        return {
          city,
          stops,
          primaryStation: stops.find((station) => station.kind === "main") ?? stops[0],
        };
      });

      return {
        province,
        districtCount: new Set(provinceStations.map((station) => station.city)).size,
        districtGroups,
      };
    })
    .filter((group) => group.districtGroups.length > 0 || !normalizedQuery);

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setQuery(selectedValue);
    setOpen(false);
  };

  return (
    <div
      className="relative mt-1.5"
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
        className="flex w-full items-center justify-between rounded-xl border border-input bg-background px-3 py-2 text-left text-sm shadow-sm"
      >
        <span className={value ? "text-foreground" : "text-muted-foreground"}>{value || placeholder}</span>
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
                  <div className="mb-2 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
                    {group.province} ({group.districtCount} districts)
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
    </div>
  );
}

type AdvertItem = {
  id: string;
  title: string;
  content: string | null;
  link_url: string | null;
  image_urls: string[];
  signedUrls: string[];
  signedUrl: string;
  slides: Array<{ url: string; caption: string }>;
  active: boolean;
};

type AdvertImageInput = {
  url: string;
  caption: string;
};

function AdvertsManager({ creds }: { creds: Creds }) {
  const listFn = useServerFn(adminListAdverts);
  const createFn = useServerFn(createAdvert);
  const updateFn = useServerFn(updateAdvert);
  const toggleFn = useServerFn(setAdvertActive);
  const deleteFn = useServerFn(deleteAdvert);
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [images, setImages] = useState<AdvertImageInput[]>([]);
  const [message, setMessage] = useState("");
  const [editingAdvertId, setEditingAdvertId] = useState<string | null>(null);

  const list = useMutation<AdvertItem[], Error, void>({
    mutationFn: async () => (await listFn({ data: creds })) as unknown as AdvertItem[],
  });
  const ads = list.data ?? [];
  const reload = list.mutate;
  useEffect(() => {
    reload();
  }, [reload]);

  const canPublish = Boolean(title.trim().length >= 2 && images.length >= 1 && images.length <= 5);

  const create = useMutation({
    mutationFn: async () => {
      if (!canPublish) {
        throw new Error("Please add a title and 1 to 5 images before publishing.");
      }
      return createFn({
        data: {
          ...creds,
          title: title.trim(),
          content: title.trim(),
          linkUrl: linkUrl.trim(),
          imageItems: images.map(({ url, caption }) => ({ url, caption: caption.trim() })),
        },
      });
    },
    onSuccess: () => {
      setTitle("");
      setLinkUrl("");
      setImages([]);
      setMessage("Advert published successfully.");
      list.mutate();
      queryClient.invalidateQueries({ queryKey: ["adverts"] });
    },
    onError: (error) => {
      setMessage((error as Error).message);
    },
  });

  const [editDrafts, setEditDrafts] = useState<Record<string, { title: string; content: string; linkUrl: string }>>({});
  const updateDetails = useMutation({
    mutationFn: (v: { advertId: string; title: string; content: string; linkUrl: string }) =>
      updateFn({
        data: {
          ...creds,
          advertId: v.advertId,
          title: v.title,
          content: v.content,
          linkUrl: v.linkUrl,
        },
      }),
    onSuccess: () => {
      setMessage("Advert updated successfully.");
      setEditingAdvertId(null);
      list.mutate();
      queryClient.invalidateQueries({ queryKey: ["adverts"] });
    },
    onError: (error) => {
      setMessage((error as Error).message);
    },
  });

  useEffect(() => {
    setEditDrafts((prev) => {
      const next = { ...prev };
      ads.forEach((ad) => {
        next[ad.id] = next[ad.id] ?? {
          title: ad.title,
          content: ad.content ?? "",
          linkUrl: ad.link_url ?? "",
        };
      });
      return next;
    });
  }, [ads]);

  const toggle = useMutation({
    mutationFn: (v: { advertId: string; active: boolean }) =>
      toggleFn({ data: { ...creds, ...v } }),
    onSuccess: () => {
      list.mutate();
      queryClient.invalidateQueries({ queryKey: ["adverts"] });
    },
  });

  const remove = useMutation({
    mutationFn: (advertId: string) => deleteFn({ data: { ...creds, advertId } }),
    onSuccess: () => {
      list.mutate();
      queryClient.invalidateQueries({ queryKey: ["adverts"] });
    },
  });

  function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;

    const remaining = 5 - images.length;
    if (remaining <= 0) {
      setMessage("You can add up to 5 images only.");
      return;
    }

    const selectedFiles = Array.from(files).slice(0, remaining);

    Promise.all(
      selectedFiles.map(
        (file) =>
          new Promise<AdvertImageInput>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve({ url: String(reader.result), caption: "" });
            reader.onerror = () => reject(new Error("The image could not be read."));
            reader.readAsDataURL(file);
          }),
      ),
    )
      .then((nextImages) => {
        setImages((prev) => [...prev, ...nextImages].slice(0, 5));
        setMessage("");
      })
      .catch((error) => {
        setMessage((error as Error).message);
      });
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[420px_1fr]">
      <div className="card-soft h-fit rounded-2xl border border-border bg-card p-6">
        <div className="flex items-start gap-3 rounded-2xl border border-primary/10 bg-primary/5 p-4">
          <div className="rounded-xl bg-primary/10 p-2 text-primary">
            <Sparkles className="size-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold">New advertisement</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add a promotion that will show on the home page slideshow.
            </p>
          </div>
        </div>

        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setMessage("");
            create.mutate();
          }}
        >
          <div>
            <Label htmlFor="ad-title" className="block">
              Title
            </Label>
            <Input
              id="ad-title"
              value={title}
              required
              minLength={2}
              placeholder="Type the promotion title"
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5"
            />
          </div>

          <div>
            <Label htmlFor="ad-link" className="block">
              Link (optional)
            </Label>
            <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2">
              <Link2 className="size-4 text-muted-foreground" />
              <Input
                id="ad-link"
                value={linkUrl}
                placeholder="https://…"
                onChange={(e) => setLinkUrl(e.target.value)}
                className="border-0 bg-transparent p-0 shadow-none focus-visible:ring-0"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="ad-image" className="block">
              Product images
            </Label>
            <div className="mt-1 rounded-2xl border border-dashed border-border bg-secondary/30 p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ImagePlus className="size-4 text-primary" />
                Upload 1 to 5 images. Add an optional description for each one.
              </div>
              <Input
                id="ad-image"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => onFiles(e.target.files)}
                className="mt-3"
              />
            </div>
            {images.length > 0 && (
              <p className="mt-2 text-sm text-muted-foreground">
                {images.length} image{images.length === 1 ? "" : "s"} ready.
              </p>
            )}
            {images.length > 0 && (
              <div className="mt-3 space-y-3">
                {images.map((image, i) => (
                  <div key={`${image.url.slice(-40)}-${i}`} className="rounded-xl border border-border/70 bg-background p-3">
                    <div className="relative">
                      <img
                        src={image.url}
                        alt={`Advert preview ${i + 1}`}
                        className="h-24 w-full rounded-lg bg-secondary object-cover"
                      />
                      <button
                        type="button"
                        aria-label={`Remove image ${i + 1}`}
                        onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                        className="absolute -right-1 -top-1 rounded-full bg-destructive px-1.5 text-xs text-destructive-foreground"
                      >
                        ×
                      </button>
                    </div>
                    <Label htmlFor={`image-caption-${i}`} className="mt-2 block text-sm">
                      Image description (optional)
                    </Label>
                    <Textarea
                      id={`image-caption-${i}`}
                      value={image.caption}
                      rows={2}
                      placeholder="Explain what this image highlights"
                      onChange={(e) =>
                        setImages((prev) =>
                          prev.map((item, index) => (index === i ? { ...item, caption: e.target.value } : item)),
                        )
                      }
                      className="mt-1.5"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={create.isPending || !canPublish}>
            <Upload className="size-4" />
            {create.isPending ? "Publishing…" : "Publish advertisement"}
          </Button>

          {message && <p className="text-sm text-muted-foreground">{message}</p>}
          {create.isError && (
            <p className="text-sm text-destructive">{(create.error as Error).message}</p>
          )}
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {list.isPending && <p className="text-muted-foreground">Loading adverts…</p>}
        {ads?.length === 0 && <p className="text-muted-foreground">No adverts yet.</p>}
        {ads?.map((ad) => {
          const draft = editDrafts[ad.id] ?? {
            title: ad.title,
            content: ad.content ?? "",
            linkUrl: ad.link_url ?? "",
          };
          const isEditing = editingAdvertId === ad.id;

          return (
          <article
            key={ad.id}
            className="card-soft self-start overflow-hidden rounded-2xl border border-border bg-card"
          >
            <div className="grid grid-cols-3 gap-1 bg-secondary p-1">
              {(ad.signedUrls.filter(Boolean).length
                ? ad.signedUrls.filter(Boolean)
                : ad.image_urls.filter(Boolean)
              ).map((url, i) => (
                <img
                  key={url.slice(-40) + i}
                  src={url}
                  alt={`${ad.title} ${i + 1}`}
                  className="h-24 w-full rounded-md bg-background object-contain"
                />
              ))}
            </div>
            <div className="p-4">
              <h3 className="font-semibold">{ad.title}</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {ad.signedUrls.length} image(s)
              </p>

              <div className="mt-3 space-y-2">
                {isEditing ? (
                  <>
                    <div>
                      <Label className="text-xs">Title</Label>
                      <Input
                        value={draft.title}
                        onChange={(e) =>
                          setEditDrafts((prev) => ({
                            ...prev,
                            [ad.id]: {
                              title: e.target.value,
                              content: prev[ad.id]?.content ?? ad.content ?? "",
                              linkUrl: prev[ad.id]?.linkUrl ?? ad.link_url ?? "",
                            },
                          }))
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Promo text</Label>
                      <Textarea
                        rows={3}
                        value={draft.content}
                        onChange={(e) =>
                          setEditDrafts((prev) => ({
                            ...prev,
                            [ad.id]: {
                              title: prev[ad.id]?.title ?? ad.title,
                              content: e.target.value,
                              linkUrl: prev[ad.id]?.linkUrl ?? ad.link_url ?? "",
                            },
                          }))
                        }
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Link</Label>
                      <Input
                        value={draft.linkUrl}
                        onChange={(e) =>
                          setEditDrafts((prev) => ({
                            ...prev,
                            [ad.id]: {
                              title: prev[ad.id]?.title ?? ad.title,
                              content: prev[ad.id]?.content ?? ad.content ?? "",
                              linkUrl: e.target.value,
                            },
                          }))
                        }
                        className="mt-1"
                      />
                    </div>
                  </>
                ) : (
                  <div className="rounded-xl border border-border/60 bg-secondary/30 p-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Preview</p>
                    <p className="mt-2 text-sm font-medium">{draft.title}</p>
                    {draft.content && <p className="mt-1 text-sm text-muted-foreground">{draft.content}</p>}
                    {draft.linkUrl && <p className="mt-1 text-sm text-primary">{draft.linkUrl}</p>}
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggle.mutate({ advertId: ad.id, active: !ad.active })}
                >
                  {ad.active ? "Hide" : "Show"}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    if (isEditing) {
                      const draft = editDrafts[ad.id];
                      if (!draft) return;
                      updateDetails.mutate({
                        advertId: ad.id,
                        title: draft.title,
                        content: draft.content,
                        linkUrl: draft.linkUrl,
                      });
                      return;
                    }

                    setEditingAdvertId(ad.id);
                  }}
                  disabled={updateDetails.isPending && isEditing}
                >
                  {isEditing ? (updateDetails.isPending ? "Saving…" : "Save") : "Edit"}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => remove.mutate(ad.id)}>
                  <Trash2 className="size-4" />
                  Delete
                </Button>
              </div>
            </div>
          </article>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card-soft rounded-2xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold">{value}</p>
    </div>
  );
}
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { AlertTriangle, Search } from "lucide-react";

import { SiteFooter, SiteHeader, formatRwf } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cancelBooking, findTicket } from "@/lib/booking.functions";

export const Route = createFileRoute("/ticket")({
  head: () => ({
    meta: [
      { title: "Find my bus ticket — TicketConnect" },
      {
        name: "description",
        content: "Enter your ticket code to see your bus trip, seats and payment status.",
      },
      { property: "og:title", content: "Find my bus ticket — TicketConnect" },
      {
        property: "og:description",
        content: "Enter your ticket code to see your bus trip, seats and payment status.",
      },
    ],
  }),
  component: TicketPage,
});

type TicketView = {
  ticket_code: string;
  passenger_name: string;
  travel_date: string;
  seats: number;
  amount_rwf: number;
  status: string;
  payment_method: string;
  bus_routes?: { operator: string; origin: string; destination: string; departure_time: string; arrival_time: string } | null;
  refund_rwf?: number;
};

function TicketPage() {
  const [code, setCode] = useState("");
  const [ticket, setTicket] = useState<TicketView | null>(null);
  const [cancelFeedback, setCancelFeedback] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const lookup = useServerFn(findTicket);
  const cancel = useServerFn(cancelBooking);
  const lookupMutation = useMutation({
    mutationFn: (ticketCode: string) => lookup({ data: { ticketCode } }),
    onSuccess: (data) => {
      setTicket(data as TicketView);
      setCancelFeedback(null);
      setCancelError(null);
    },
  });
  const cancelMutation = useMutation({
    mutationFn: (ticketCode: string) => cancel({ data: { ticketCode } }),
    onSuccess: (data) => {
      const success = data as { status: string; refund_rwf?: number };
      setTicket((current) => (current ? { ...current, status: success.status, refund_rwf: success.refund_rwf } : current));
      setCancelFeedback(
        success.status === "cancelled"
          ? `Your trip was cancelled. ${formatRwf(success.refund_rwf ?? 0)} will be returned to you.`
          : "Your ticket is still active.",
      );
      setCancelError(null);
    },
    onError: (error) => {
      setCancelError((error as Error).message);
      setCancelFeedback(null);
    },
  });

  const route = ticket?.bus_routes;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-12">
        <h1 className="text-3xl font-bold">Find my ticket</h1>
        <p className="mt-2 text-muted-foreground">
          Type the ticket code you received after booking, for example RW-4K7QAB.
        </p>

        <form
          className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.trim().length >= 4) lookupMutation.mutate(code.trim());
          }}
        >
          <div className="flex-1">
            <Label htmlFor="code">Ticket code</Label>
            <Input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="RW-XXXXXX"
              className="mt-1.5"
            />
          </div>
          <Button type="submit" disabled={lookupMutation.isPending}>
            <Search className="size-4" />
            {lookupMutation.isPending ? "Searching..." : "Search"}
          </Button>
        </form>

        {lookupMutation.isError && (
          <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {(lookupMutation.error as Error).message}
          </p>
        )}

        {ticket && (
          <div className="card-soft mt-8 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-bold">{ticket.ticket_code}</span>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase">
                {ticket.status}
              </span>
            </div>
            {route ? (
              <>
                <p className="mt-4 text-lg font-semibold">
                  {route.origin} → {route.destination}
                </p>
                <dl className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <Row label="Passenger" value={ticket.passenger_name} />
                  <Row label="Operator" value={route.operator} />
                  <Row label="Travel date" value={ticket.travel_date} />
                  <Row
                    label="Departure"
                    value={`${route.departure_time} → ${route.arrival_time}`}
                  />
                  <Row label="Seats" value={String(ticket.seats)} />
                  <Row label="Total" value={formatRwf(ticket.amount_rwf)} />
                </dl>

                <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                    <div>
                      <p className="font-semibold">Cancel this travel</p>
                      <p className="mt-1">
                        If you cancel, 25% of the paid amount will be deducted and the remaining balance will be refunded.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">
                      {ticket.status === "cancelled"
                        ? "This ticket has already been cancelled."
                        : "You can still cancel this booking before the trip begins."}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      className="border-destructive text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        if (ticket.status === "cancelled") return;
                        const confirmed = window.confirm(
                          "If you cancel this travel, 25% of the paid amount will be deducted. Do you want to continue?",
                        );
                        if (!confirmed) return;
                        cancelMutation.mutate(ticket.ticket_code);
                      }}
                      disabled={cancelMutation.isPending || ticket.status === "cancelled"}
                    >
                      {cancelMutation.isPending ? "Cancelling..." : "Cancel travel"}
                    </Button>
                  </div>
                  {cancelFeedback && (
                    <p className="mt-3 rounded-lg bg-emerald-100 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      {cancelFeedback}
                    </p>
                  )}
                  {cancelError && (
                    <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                      {cancelError}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-border bg-secondary/40 p-4 text-sm text-muted-foreground">
                This booking was found, but its trip details are no longer available.
              </div>
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
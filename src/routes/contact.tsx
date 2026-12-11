import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Building2, Clock3, Mail, MapPin, Phone } from "lucide-react";

import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact TicketConnect" },
      {
        name: "description",
        content: "Get in touch with TicketConnect for support, partnerships or travel enquiries in Rwanda.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
        <section className="rounded-3xl border border-border bg-card p-8 shadow-sm sm:p-10">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">Contact us</p>
            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">We are here to help you travel with confidence</h1>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Whether you need help with a booking, want to learn more about the service, or are an agency looking to collaborate, our team is ready to assist you.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="outline" asChild>
                <a href="mailto:hello@ticketconnect.rw">
                  <Mail className="size-4" />
                  Send email
                </a>
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <form className="rounded-2xl border border-border bg-secondary/40 p-5">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium" htmlFor="name">Username</label>
                  <Input id="name" placeholder="Enter your name" className="mt-1.5" />
                </div>
                <div>
                  <label className="text-sm font-medium" htmlFor="contact">Contact</label>
                  <Input id="contact" placeholder="Enter your email or phone number" className="mt-1.5" />
                  <p className="mt-2 text-xs text-muted-foreground">Provide the best way to reach you and we’ll reply by email or phone.</p>
                </div>
                <div>
                  <label className="text-sm font-medium" htmlFor="message">Message</label>
                  <Textarea id="message" rows={5} placeholder="Tell us how we can help you" className="mt-1.5" />
                </div>
              </div>
              <Button className="mt-5 w-full">
                Send message
              </Button>
            </form>

            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-secondary/40 p-5">
                <div className="flex items-center gap-2 font-semibold">
                  <Phone className="size-4 text-primary" />
                  Phone support
                </div>
                <p className="mt-2 text-sm text-muted-foreground">Speak with our team for trip support, booking questions or general enquiries.</p>
                <a href="tel:+250788123456" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
                  +250 788 123 456
                  <ArrowRight className="size-4" />
                </a>
              </div>

              <div className="rounded-2xl border border-border bg-secondary/40 p-5">
                <div className="flex items-center gap-2 font-semibold">
                  <Mail className="size-4 text-primary" />
                  Email support
                </div>
                <p className="mt-2 text-sm text-muted-foreground">Send us a message for feedback, partnership requests or travel assistance.</p>
                <a href="mailto:hello@ticketconnect.rw" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary">
                  hello@ticketconnect.rw
                  <ArrowRight className="size-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-border bg-background/70 p-5">
              <div className="flex items-center gap-2 font-semibold">
                <MapPin className="size-4 text-primary" />
                Office location
              </div>
              <p className="mt-2 text-sm text-muted-foreground">Kigali, Rwanda</p>
            </div>
            <div className="rounded-2xl border border-border bg-background/70 p-5">
              <div className="flex items-center gap-2 font-semibold">
                <Clock3 className="size-4 text-primary" />
                Response time
              </div>
              <p className="mt-2 text-sm text-muted-foreground">We usually reply during working hours and will support you as quickly as possible.</p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border border-border bg-secondary/30 p-6">
            <div className="flex items-center gap-2 font-semibold">
              <Building2 className="size-4 text-primary" />
              For agencies and partners
            </div>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              If you represent a bus company or want to improve your route visibility on TicketConnect, contact us and we will discuss the next steps.
            </p>
            <Link to="/agencies" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary">
              Browse agencies
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

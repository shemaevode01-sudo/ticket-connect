import { z } from "zod";

export const bookingInput = z.object({
  routeId: z.string().min(1),
  passengerName: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .min(9)
    .max(20)
    .regex(/^[0-9+\s-]+$/, "Enter a valid phone number"),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  seats: z.number().int().min(1).max(10),
  paymentMethod: z.enum(["mtn_momo", "airtel_money", "cash_on_board"]),
});

export const lookupInput = z.object({
  ticketCode: z.string().trim().min(4).max(20),
});

export const cancelBookingInput = z.object({
  ticketCode: z.string().trim().min(4).max(20),
});

export const adminInput = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const adminStatusInput = adminInput.extend({
  bookingId: z.string().min(1),
  status: z.enum(["reserved", "paid", "cancelled"]),
});

export const deleteBookingInput = adminInput.extend({
  bookingId: z.string().min(1),
});

export const advertImageInput = z.object({
  url: z
    .string()
    .regex(/^data:image\/(png|jpe?g|webp|gif);base64,/, "Upload PNG, JPG, WEBP or GIF images")
    .max(8_000_000, "One image is too large (max ~5MB each)"),
  caption: z.string().trim().max(180).optional().default(""),
});

export const advertCreateInput = adminInput.extend({
  title: z.string().trim().min(2).max(120),
  content: z.string().trim().max(600).optional().default(""),
  linkUrl: z.string().trim().max(300).optional().default(""),
  imageItems: z.array(advertImageInput).min(1, "Add at least one image").max(5, "You can add up to 5 images"),
});

export const advertUpdateInput = adminInput.extend({
  advertId: z.string().min(1),
  title: z.string().trim().min(2).max(120).optional(),
  content: z.string().trim().max(600).optional().default(""),
  linkUrl: z.string().trim().max(300).optional().default(""),
});

export const advertIdInput = adminInput.extend({
  advertId: z.string().min(1),
});

export const advertToggleInput = advertIdInput.extend({
  active: z.boolean(),
});

export const agencyCreateInput = adminInput.extend({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(600).optional().default(""),
  phone: z.string().trim().min(9).max(40).optional().default(""),
  headOffice: z.string().trim().min(2).max(120).optional().default(""),
  destinations: z.array(z.string().trim().min(2)).min(1),
  active: z.boolean().default(true),
});

export const agencyUpdateInput = adminInput.extend({
  agencyId: z.string().min(1),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(600).optional().default(""),
  phone: z.string().trim().min(9).max(40).optional().default(""),
  headOffice: z.string().trim().min(2).max(120).optional().default(""),
  destinations: z.array(z.string().trim().min(2)).optional(),
  active: z.boolean().optional(),
});

export const agencyIdInput = adminInput.extend({
  agencyId: z.string().min(1),
});

export const routeCreateInput = adminInput.extend({
  operator: z.string().trim().min(2).max(120),
  origin: z.string().trim().min(2).max(120),
  destination: z.string().trim().min(2).max(120),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
  departureTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:mm format"),
  arrivalTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:mm format"),
  priceRwf: z.number().int().min(0),
  totalSeats: z.number().int().min(1).max(100),
  active: z.boolean().default(true),
  showOnHome: z.boolean().default(false),
});

export const routeUpdateInput = adminInput.extend({
  routeId: z.string().min(1),
  operator: z.string().trim().min(2).max(120).optional(),
  origin: z.string().trim().min(2).max(120).optional(),
  destination: z.string().trim().min(2).max(120).optional(),
  travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format").optional(),
  departureTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:mm format").optional(),
  arrivalTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:mm format").optional(),
  priceRwf: z.number().int().min(0).optional(),
  totalSeats: z.number().int().min(1).max(100).optional(),
  active: z.boolean().optional(),
  showOnHome: z.boolean().optional(),
});

export const routePriceUpdateInput = adminInput.extend({
  routeId: z.string().min(1),
  priceRwf: z.number().int().min(0),
});

export const routeIdInput = adminInput.extend({
  routeId: z.string().min(1),
});

export function makeTicketCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return `RW-${out}`;
}

export function checkAdmin(creds: { username: string; password: string }) {
  const user = process.env.ADMIN_USERNAME;
  const pass = process.env.ADMIN_PASSWORD ?? process.env.ADMIN_PASSCODE;
  if (!user || !pass || creds.username.trim() !== user || creds.password !== pass) {
    throw new Error("Wrong username or password");
  }
}
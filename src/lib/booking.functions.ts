import { createServerFn } from "@tanstack/react-start";
import { getDb } from "@/integrations/mongodb/client.server";
import {
  adminInput,
  adminStatusInput,
  deleteBookingInput,
  agencyCreateInput,
  agencyIdInput,
  agencyUpdateInput,
  routeCreateInput,
  routeIdInput,
  routePriceUpdateInput,
  routeUpdateInput,
  advertCreateInput,
  advertIdInput,
  advertToggleInput,
  advertUpdateInput,
  bookingInput,
  cancelBookingInput,
  checkAdmin,
  lookupInput,
  makeTicketCode,
} from "./booking.server";

async function toObjectId(id: string) {
  const { ObjectId } = await import("mongodb");
  if (!ObjectId.isValid(id)) throw new Error("Invalid ID");
  return new ObjectId(id);
}

function toSerializable(value: unknown) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeAdvert(ad: Record<string, any>) {
  const safeAd = { ...ad };
  delete safeAd._id;
  if (safeAd.created_at instanceof Date) {
    safeAd.created_at = safeAd.created_at.toISOString();
  }

  const slides = Array.isArray(safeAd.image_items)
    ? safeAd.image_items
        .filter((item: any) => item && typeof item === "object" && item.url)
        .map((item: any) => ({ url: String(item.url), caption: String(item.caption ?? "") }))
    : [];

  const fallbackUrls = Array.isArray(safeAd.image_urls)
    ? safeAd.image_urls
    : safeAd.image_url
      ? [safeAd.image_url]
      : [];

  const resolvedSlides = slides.length > 0
    ? slides
    : fallbackUrls.map((url: string) => ({ url: String(url), caption: "" }));

  return {
    ...safeAd,
    slides: resolvedSlides,
    image_items: resolvedSlides,
    image_urls: resolvedSlides.map((slide: { url: string; caption: string }) => slide.url),
    signedSlides: resolvedSlides,
    signedUrls: resolvedSlides.map((slide: { url: string; caption: string }) => slide.url),
    signedUrl: resolvedSlides[0]?.url ?? "",
  };
}

async function ensureSeedData(db: Awaited<ReturnType<typeof getDb>>) {
  const stationCount = await db.collection("bus_stations").countDocuments();
  const agencyCount = await db.collection("bus_agencies").countDocuments();
  const routeCount = await db.collection("bus_routes").countDocuments();
  const advertCount = await db.collection("advertisements").countDocuments();

  if (stationCount === 0) {
    await db.collection("bus_stations").insertMany([
      // Kigali City
      {
        name: "Gasabo Bus Park",
        city: "Gasabo",
        province: "Kigali City",
        description: "Main terminal for Gasabo district.",
        agencies: ["Volcano Express", "Ritco Ltd"],
        created_at: new Date(),
      },
      {
        name: "Kicukiro Bus Park",
        city: "Kicukiro",
        province: "Kigali City",
        description: "Main terminal for Kicukiro district.",
        agencies: ["Horizon Express", "Ritco Ltd"],
        created_at: new Date(),
      },
      {
        name: "Nyarugenge Bus Park",
        city: "Nyarugenge",
        province: "Kigali City",
        description: "Main terminal for Nyarugenge district.",
        agencies: ["Volcano Express", "Horizon Express"],
        created_at: new Date(),
      },
      // Eastern Province
      {
        name: "Bugesera Bus Park",
        city: "Bugesera",
        province: "Eastern",
        description: "Primary stop for Bugesera district.",
        agencies: ["Ritco Ltd", "Horizon Express"],
        created_at: new Date(),
      },
      {
        name: "Gatsibo Bus Park",
        city: "Gatsibo",
        province: "Eastern",
        description: "Primary stop for Gatsibo district.",
        agencies: ["Volcano Express", "Ritco Ltd"],
        created_at: new Date(),
      },
      {
        name: "Kayonza Bus Park",
        city: "Kayonza",
        province: "Eastern",
        description: "Primary stop for Kayonza district.",
        agencies: ["Horizon Express", "Volcano Express"],
        created_at: new Date(),
      },
      {
        name: "Kirehe Bus Park",
        city: "Kirehe",
        province: "Eastern",
        description: "Primary stop for Kirehe district.",
        agencies: ["Ritco Ltd"],
        created_at: new Date(),
      },
      {
        name: "Ngoma Bus Park",
        city: "Ngoma",
        province: "Eastern",
        description: "Primary stop for Ngoma district.",
        agencies: ["Horizon Express", "Volcano Express"],
        created_at: new Date(),
      },
      {
        name: "Nyagatare Bus Park",
        city: "Nyagatare",
        province: "Eastern",
        description: "Primary stop for Nyagatare district.",
        agencies: ["Horizon Express"],
        created_at: new Date(),
      },
      {
        name: "Rwamagana Bus Park",
        city: "Rwamagana",
        province: "Eastern",
        description: "Primary stop for Rwamagana district.",
        agencies: ["Volcano Express", "Ritco Ltd"],
        created_at: new Date(),
      },
      // Northern Province
      {
        name: "Burera Bus Park",
        city: "Burera",
        province: "Northern",
        description: "Primary stop for Burera district.",
        agencies: ["Volcano Express"],
        created_at: new Date(),
      },
      {
        name: "Gakenke Bus Park",
        city: "Gakenke",
        province: "Northern",
        description: "Primary stop for Gakenke district.",
        agencies: ["Ritco Ltd"],
        created_at: new Date(),
      },
      {
        name: "Gicumbi Bus Park",
        city: "Gicumbi",
        province: "Northern",
        description: "Primary stop for Gicumbi district.",
        agencies: ["Volcano Express", "Horizon Express"],
        created_at: new Date(),
      },
      {
        name: "Musanze Bus Park",
        city: "Musanze",
        province: "Northern",
        description: "Primary stop for Musanze district.",
        agencies: ["Volcano Express", "Horizon Express"],
        created_at: new Date(),
      },
      {
        name: "Rulindo Bus Park",
        city: "Rulindo",
        province: "Northern",
        description: "Primary stop for Rulindo district.",
        agencies: ["Ritco Ltd"],
        created_at: new Date(),
      },
      // Western Province
      {
        name: "Karongi Bus Park",
        city: "Karongi",
        province: "Western",
        description: "Primary stop for Karongi district.",
        agencies: ["Volcano Express"],
        created_at: new Date(),
      },
      {
        name: "Ngororero Bus Park",
        city: "Ngororero",
        province: "Western",
        description: "Primary stop for Ngororero district.",
        agencies: ["Ritco Ltd", "Volcano Express"],
        created_at: new Date(),
      },
      {
        name: "Nyabihu Bus Park",
        city: "Nyabihu",
        province: "Western",
        description: "Primary stop for Nyabihu district.",
        agencies: ["Horizon Express"],
        created_at: new Date(),
      },
      {
        name: "Rubavu Bus Park",
        city: "Rubavu",
        province: "Western",
        description: "Primary stop for Rubavu district.",
        agencies: ["Volcano Express", "Horizon Express"],
        created_at: new Date(),
      },
      {
        name: "Rusizi Bus Park",
        city: "Rusizi",
        province: "Western",
        description: "Primary stop for Rusizi district.",
        agencies: ["Ritco Ltd"],
        created_at: new Date(),
      },
      {
        name: "Rutsiro Bus Park",
        city: "Rutsiro",
        province: "Western",
        description: "Primary stop for Rutsiro district.",
        agencies: ["Volcano Express"],
        created_at: new Date(),
      },
      {
        name: "Nyamasheke Bus Park",
        city: "Nyamasheke",
        province: "Western",
        description: "Primary stop for Nyamasheke district.",
        agencies: ["Volcano Express", "Ritco Ltd"],
        created_at: new Date(),
      },
      // Southern Province
      {
        name: "Gisagara Bus Park",
        city: "Gisagara",
        province: "Southern",
        description: "Primary stop for Gisagara district.",
        agencies: ["Ritco Ltd"],
        created_at: new Date(),
      },
      {
        name: "Huye Bus Park",
        city: "Huye",
        province: "Southern",
        description: "Primary stop for Huye district.",
        agencies: ["Ritco Ltd", "Horizon Express"],
        created_at: new Date(),
      },
      {
        name: "Kamonyi Bus Park",
        city: "Kamonyi",
        province: "Southern",
        description: "Primary stop for Kamonyi district.",
        agencies: ["Volcano Express"],
        created_at: new Date(),
      },
      {
        name: "Muhanga Bus Park",
        city: "Muhanga",
        province: "Southern",
        description: "Primary stop for Muhanga district.",
        agencies: ["Ritco Ltd"],
        created_at: new Date(),
      },
      {
        name: "Nyamagabe Bus Park",
        city: "Nyamagabe",
        province: "Southern",
        description: "Primary stop for Nyamagabe district.",
        agencies: ["Horizon Express"],
        created_at: new Date(),
      },
      {
        name: "Nyanza Bus Park",
        city: "Nyanza",
        province: "Southern",
        description: "Primary stop for Nyanza district.",
        agencies: ["Ritco Ltd"],
        created_at: new Date(),
      },
      {
        name: "Nyaruguru Bus Park",
        city: "Nyaruguru",
        province: "Southern",
        description: "Primary stop for Nyaruguru district.",
        agencies: ["Horizon Express"],
        created_at: new Date(),
      },
      {
        name: "Ruhango Bus Park",
        city: "Ruhango",
        province: "Southern",
        description: "Primary stop for Ruhango district.",
        agencies: ["Volcano Express"],
        created_at: new Date(),
      },
    ]);
  }

  if (agencyCount === 0) {
    await db.collection("bus_agencies").insertMany([
      {
        name: "RITCO Ltd",
        description: "National carrier connecting Kigali with major towns across Rwanda.",
        phone: "+250 788 300 200",
        head_office: "Nyabugogo, Kigali",
        destinations: ["Kigali", "Huye", "Rubavu", "Musanze", "Ngororero"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Volcano Express",
        description: "Intercity operator serving the south, north and west of Rwanda.",
        phone: "+250 788 300 100",
        head_office: "Nyabugogo, Kigali",
        destinations: ["Kigali", "Muhanga", "Huye", "Musanze", "Rubavu"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Horizon Express Ltd",
        description: "Southern province operator covering Huye, Nyanza and nearby districts.",
        phone: "+250 788 300 104",
        head_office: "Huye",
        destinations: ["Kigali", "Huye", "Nyanza", "Nyaruguru"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Virunga Express",
        description: "Operator serving the volcano region with links to Musanze and Rubavu.",
        phone: "+250 788 300 105",
        head_office: "Musanze",
        destinations: ["Kigali", "Musanze", "Rubavu", "Gisenyi"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Capital Express Ltd",
        description: "Intercity carrier for eastern and northern corridors.",
        phone: "+250 788 300 106",
        head_office: "Kigali",
        destinations: ["Kigali", "Nyagatare", "Rwamagana", "Musanze"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Kivu Belt Express Ltd",
        description: "Western operator serving Rusizi, Karongi and Rubavu.",
        phone: "+250 788 300 107",
        head_office: "Rubavu",
        destinations: ["Kigali", "Rubavu", "Karongi", "Rusizi"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Trinity Express",
        description: "Regional carrier for cross-border travel to Uganda, Kenya and the DRC.",
        phone: "+250 788 300 108",
        head_office: "Kigali",
        destinations: ["Kigali", "Kampala", "Nairobi", "Goma"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Jaguar Bus Company",
        description: "Regional transport company serving Rwanda-Uganda routes.",
        phone: "+250 788 300 109",
        head_office: "Kigali",
        destinations: ["Kigali", "Kampala", "Mbarara"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Mash Bus Services",
        description: "Long-distance coach service for East African travel.",
        phone: "+250 788 300 110",
        head_office: "Kigali",
        destinations: ["Kigali", "Nairobi", "Mombasa"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Alpha Express",
        description: "Cross-border and charter operator for Rwanda and the region.",
        phone: "+250 788 300 111",
        head_office: "Kigali",
        destinations: ["Kigali", "Kampala", "Bujumbura", "Goma"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Select Express Agency",
        description: "Express operator for intercity and regional travel.",
        phone: "+250 788 300 112",
        head_office: "Kigali",
        destinations: ["Kigali", "Muhanga", "Nyagatare", "Karongi"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Shalom Transportation",
        description: "Provincial and cross-border transport provider.",
        phone: "+250 788 300 113",
        head_office: "Kigali",
        destinations: ["Kigali", "Huye", "Rusizi", "Kayonza"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Jali Transport Ltd",
        description: "Urban commuter operator serving Kigali neighborhoods and main corridors.",
        phone: "+250 788 300 114",
        head_office: "Kigali",
        destinations: ["Kigali", "Nyabugogo", "Kacyiru", "Remera", "Kanombe"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Kigali Bus Services (KBS) Ltd",
        description: "Large urban fleet operator focused on central Kigali and airport routes.",
        phone: "+250 788 300 115",
        head_office: "Kigali",
        destinations: ["Kigali", "Downtown", "Kimironko", "Kacyiru", "Airport"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Royal Express",
        description: "City and suburban transport operator covering south and east Kigali zones.",
        phone: "+250 788 300 116",
        head_office: "Kigali",
        destinations: ["Kigali", "Kicukiro", "Gahanga", "Gatenga", "Bugesera"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "City Center Transport Cooperative",
        description: "Cooperative network serving secondary intra-city commuter routes.",
        phone: "+250 788 300 117",
        head_office: "Kigali",
        destinations: ["Kigali", "Nyarugenge", "Gasabo", "Kicukiro"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Musanze Transport Cooperative",
        description: "Regional cooperative linking Musanze with nearby northern districts.",
        phone: "+250 788 300 118",
        head_office: "Musanze",
        destinations: ["Musanze", "Burera", "Gakenke", "Ruhengeri"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Rubavu Transport Cooperative",
        description: "Western cooperative serving Rubavu town and surrounding communities.",
        phone: "+250 788 300 119",
        head_office: "Rubavu",
        destinations: ["Rubavu", "Nyabihu", "Rutsiro", "Gisenyi"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Nyagatare Transport Cooperative",
        description: "Eastern cooperative connecting local markets and district centers.",
        phone: "+250 788 300 120",
        head_office: "Nyagatare",
        destinations: ["Nyagatare", "Kayonza", "Ngoma", "Rwamagana"],
        active: true,
        created_at: new Date(),
      },
      {
        name: "Fidelity Express",
        description: "Express carrier for intercity and regional trips across Rwanda.",
        phone: "+250 788 300 121",
        head_office: "Kigali",
        destinations: ["Kigali", "Muhanga", "Karongi", "Nyagatare"],
        active: true,
        created_at: new Date(),
      },
    ]);
  }

  if (routeCount === 0) {
    const now = new Date();
    const buildDepartureTime = (offsetMinutes: number) => {
      const departure = new Date(now.getTime() + offsetMinutes * 60_000);
      return `${String(departure.getHours()).padStart(2, "0")}:${String(departure.getMinutes()).padStart(2, "0")}`;
    };

    await db.collection("bus_routes").insertMany([
      {
        operator: "RITCO Ltd",
        origin: "Kigali",
        destination: "Huye",
        departure_time: buildDepartureTime(20),
        arrival_time: buildDepartureTime(95),
        price_rwf: 8500,
        total_seats: 45,
        active: true,
        created_at: new Date(),
      },
      {
        operator: "Volcano Express",
        origin: "Kigali",
        destination: "Musanze",
        departure_time: buildDepartureTime(40),
        arrival_time: buildDepartureTime(130),
        price_rwf: 9800,
        total_seats: 40,
        active: true,
        created_at: new Date(),
      },
      {
        operator: "Horizon Express Ltd",
        origin: "Kigali",
        destination: "Nyanza",
        departure_time: buildDepartureTime(55),
        arrival_time: buildDepartureTime(145),
        price_rwf: 7200,
        total_seats: 35,
        active: true,
        created_at: new Date(),
      },
      {
        operator: "Virunga Express",
        origin: "Kigali",
        destination: "Rubavu",
        departure_time: buildDepartureTime(75),
        arrival_time: buildDepartureTime(180),
        price_rwf: 11000,
        total_seats: 38,
        active: true,
        created_at: new Date(),
      },
      {
        operator: "Capital Express Ltd",
        origin: "Kigali",
        destination: "Nyagatare",
        departure_time: buildDepartureTime(90),
        arrival_time: buildDepartureTime(210),
        price_rwf: 9000,
        total_seats: 40,
        active: true,
        created_at: new Date(),
      },
      {
        operator: "Kivu Belt Express Ltd",
        origin: "Kigali",
        destination: "Karongi",
        departure_time: buildDepartureTime(105),
        arrival_time: buildDepartureTime(240),
        price_rwf: 12500,
        total_seats: 34,
        active: true,
        created_at: new Date(),
      },
      {
        operator: "Trinity Express",
        origin: "Kigali",
        destination: "Kampala",
        departure_time: buildDepartureTime(120),
        arrival_time: buildDepartureTime(300),
        price_rwf: 28000,
        total_seats: 30,
        active: true,
        created_at: new Date(),
      },
      {
        operator: "Jaguar Bus Company",
        origin: "Kigali",
        destination: "Mbarara",
        departure_time: buildDepartureTime(140),
        arrival_time: buildDepartureTime(330),
        price_rwf: 25500,
        total_seats: 32,
        active: true,
        created_at: new Date(),
      },
      {
        operator: "Jali Transport Ltd",
        origin: "Kigali",
        destination: "Kicukiro",
        departure_time: buildDepartureTime(160),
        arrival_time: buildDepartureTime(220),
        price_rwf: 3500,
        total_seats: 28,
        active: true,
        created_at: new Date(),
      },
    ]);
  }

  if (advertCount === 0) {
    await db.collection("advertisements").insertOne({
      title: "Travel safely to Ngororero",
      content: "Book a bus ticket to Ngororero district from Kigali and enjoy fast, comfortable travel.",
      link_url: null,
      image_urls: [],
      sort_order: 0,
      active: true,
      created_at: new Date(),
    });
  }
}

function getBookingDeadline(routeDepartureTime: string, travelDate: string) {
  const [hour, minute] = routeDepartureTime.split(":").map(Number);
  const [year, month, day] = travelDate.split("-").map(Number);
  const departureAt = new Date(year, month - 1, day, hour, minute, 0, 0);
  return new Date(departureAt.getTime() - 60 * 60 * 1000);
}

export const createBooking = createServerFn({ method: "POST" })
  .validator((data: unknown) => bookingInput.parse(data))
  .handler(async ({ data }) => {
    const db = await getDb();
    await ensureSeedData(db);

    const routeId = String(data.routeId).trim();
    const { ObjectId } = await import("mongodb");
    const routeQuery = ObjectId.isValid(routeId)
      ? ({ _id: new ObjectId(routeId), active: true } as Record<string, unknown>)
      : ({ $or: [{ _id: routeId }, { id: routeId }], active: true } as Record<string, unknown>);

    const route = await db.collection("bus_routes").findOne(routeQuery);
    if (!route) throw new Error("That trip is no longer available");

    const bookingDeadline = getBookingDeadline(route.departure_time as string, data.travelDate);
    if (new Date() > bookingDeadline) {
      throw new Error("Bookings close 1 hour before departure");
    }

    const seatsTaken = await db.collection("bookings").countDocuments({
      route_id: route._id,
      travel_date: data.travelDate,
      status: { $ne: "cancelled" },
    });

    const seatsLeft = (route.total_seats as number) - seatsTaken;
    if (data.seats > seatsLeft) {
      throw new Error(`Only ${Math.max(seatsLeft, 0)} seat(s) left on that trip`);
    }

    const ticketCode = makeTicketCode();
    const bookingDoc = {
      ticket_code: ticketCode,
      route_id: route._id,
      passenger_name: data.passengerName,
      phone: data.phone,
      travel_date: data.travelDate,
      seats: data.seats,
      amount_rwf: (route.price_rwf as number) * data.seats,
      payment_method: data.paymentMethod,
      status: data.paymentMethod === "cash_on_board" ? "reserved" : "paid",
      created_at: new Date(),
    };

    const result = await db.collection("bookings").insertOne(bookingDoc);
    if (!result.insertedId) throw new Error("Could not create booking");

    return toSerializable({
      ticket_code: bookingDoc.ticket_code,
      passenger_name: bookingDoc.passenger_name,
      travel_date: bookingDoc.travel_date,
      seats: bookingDoc.seats,
      amount_rwf: bookingDoc.amount_rwf,
      payment_method: bookingDoc.payment_method,
      status: bookingDoc.status,
    });
  });

export const findTicket = createServerFn({ method: "POST" })
  .validator((data: unknown) => lookupInput.parse(data))
  .handler(async ({ data }) => {
    const db = await getDb();
    await ensureSeedData(db);

    const normalizedCode = data.ticketCode.trim().toUpperCase();
    const booking = await db.collection("bookings").findOne({
      ticket_code: { $regex: `^${normalizedCode.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });

    if (!booking) throw new Error("No ticket found with that code");

    const { ObjectId } = await import("mongodb");
    const routeId = booking.route_id;
    const routeQuery = ObjectId.isValid(String(routeId))
      ? ({ _id: new ObjectId(String(routeId)) } as Record<string, unknown>)
      : ({ $or: [{ _id: String(routeId) }, { id: String(routeId) }] } as Record<string, unknown>);

    const route = await db.collection("bus_routes").findOne(routeQuery);

    return toSerializable({
      ticket_code: booking.ticket_code,
      passenger_name: booking.passenger_name,
      travel_date: booking.travel_date,
      seats: booking.seats,
      amount_rwf: booking.amount_rwf,
      status: booking.status,
      payment_method: booking.payment_method,
      bus_routes: route
        ? {
            operator: route.operator,
            origin: route.origin,
            destination: route.destination,
            departure_time: route.departure_time,
            arrival_time: route.arrival_time,
          }
        : null,
    });
  });

export const cancelBooking = createServerFn({ method: "POST" })
  .validator((data: unknown) => cancelBookingInput.parse(data))
  .handler(async ({ data }) => {
    const db = await getDb();
    await ensureSeedData(db);

    const normalizedCode = data.ticketCode.trim().toUpperCase();
    const booking = await db.collection("bookings").findOne({
      ticket_code: { $regex: `^${normalizedCode.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    });

    if (!booking) throw new Error("No ticket found with that code");

    if (booking.status === "cancelled") {
      return toSerializable({
        ticket_code: booking.ticket_code,
        status: booking.status,
        refund_rwf: 0,
      });
    }

    const amountRwf = Number(booking.amount_rwf ?? 0);
    const cancellationFeeRwf = Math.max(0, Math.round(amountRwf * 0.25));
    const refundRwf = Math.max(0, amountRwf - cancellationFeeRwf);

    await db.collection("bookings").updateOne(
      { _id: booking._id },
      {
        $set: {
          status: "cancelled",
          cancelled_at: new Date(),
          cancellation_fee_rwf: cancellationFeeRwf,
          refund_rwf: refundRwf,
        },
      },
    );

    return toSerializable({
      ticket_code: booking.ticket_code,
      status: "cancelled",
      refund_rwf: refundRwf,
      cancellation_fee_rwf: cancellationFeeRwf,
    });
  });

export const getAdminData = createServerFn({ method: "POST" })
  .validator((data: unknown) => adminInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    await ensureSeedData(db);

    const bookings = await db
      .collection("bookings")
      .aggregate([
        {
          $lookup: {
            from: "bus_routes",
            localField: "route_id",
            foreignField: "_id",
            as: "bus_routes",
          },
        },
        { $unwind: "$bus_routes" },
        { $sort: { created_at: -1 } },
        { $limit: 500 },
        {
          $project: {
            _id: 0,
            id: { $toString: "$_id" },
            ticket_code: 1,
            passenger_name: 1,
            phone: 1,
            travel_date: 1,
            seats: 1,
            amount_rwf: 1,
            cancellation_fee_rwf: 1,
            refund_rwf: 1,
            status: 1,
            payment_method: 1,
            created_at: 1,
            bus_routes: {
              operator: "$bus_routes.operator",
              origin: "$bus_routes.origin",
              destination: "$bus_routes.destination",
              departure_time: "$bus_routes.departure_time",
            },
          },
        },
      ])
      .toArray();

    const rows = bookings ?? [];
    const active = rows.filter((b) => b.status !== "cancelled");
    return toSerializable({
      bookings: rows,
      stats: {
        total: rows.length,
        seats: active.reduce((s, b) => s + b.seats, 0),
        revenue: rows.reduce((s, b) => {
          const amount = Number(b.amount_rwf ?? 0);
          const collected = Number(b.cancellation_fee_rwf ?? 0);
          if (b.status === "cancelled") {
            return s + collected;
          }
          if (b.status === "paid") {
            return s + amount;
          }
          return s;
        }, 0),
        pending: rows.filter((b) => b.status === "reserved").length,
      },
    });
  });

export const setBookingStatus = createServerFn({ method: "POST" })
  .validator((data: unknown) => adminStatusInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const booking = await db.collection("bookings").findOne({ _id: toObjectId(data.bookingId) });
    const amountRwf = Number((booking?.amount_rwf as number | undefined) ?? 0);
    const cancellationFeeRwf = Math.max(0, Math.round(amountRwf * 0.25));
    const refundRwf = Math.max(0, amountRwf - cancellationFeeRwf);
    const result = await db.collection("bookings").updateOne(
      { _id: toObjectId(data.bookingId) },
      {
        $set:
          data.status === "cancelled"
            ? {
                status: data.status,
                cancelled_at: new Date(),
                cancellation_fee_rwf: cancellationFeeRwf,
                refund_rwf: refundRwf,
              }
            : {
                status: data.status,
                cancellation_fee_rwf: 0,
                refund_rwf: 0,
              },
      },
    );
    if (result.matchedCount === 0) throw new Error("Booking not found");
    return { ok: true };
  });

export const deleteBooking = createServerFn({ method: "POST" })
  .validator((data: unknown) => deleteBookingInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const result = await db.collection("bookings").deleteOne({ _id: toObjectId(data.bookingId) });
    if (result.deletedCount === 0) throw new Error("Booking not found");
    return { ok: true };
  });

export const listRoutes = createServerFn({ method: "GET" }).handler(async () => {
  const db = await getDb();
  await ensureSeedData(db);
  return db
    .collection("bus_routes")
    .find({ active: true })
    .sort({ travel_date: 1, departure_time: 1 })
    .project({
      id: { $toString: "$_id" },
      operator: 1,
      origin: 1,
      destination: 1,
      travel_date: 1,
      departure_time: 1,
      arrival_time: 1,
      price_rwf: 1,
      total_seats: 1,
      active: 1,
      show_on_home: 1,
    })
    .toArray();
});

export const listStations = createServerFn({ method: "GET" }).handler(async () => {
  const db = await getDb();
  await ensureSeedData(db);
  return toSerializable(
    await db
      .collection("bus_stations")
      .find({})
      .sort({ province: 1, name: 1 })
      .project({
        _id: 0,
        id: { $toString: "$_id" },
        name: 1,
        city: 1,
        province: 1,
        description: 1,
        agencies: 1,
      })
      .toArray(),
  );
});

export const listAdverts = createServerFn({ method: "GET" }).handler(async () => {
  const db = await getDb();
  await ensureSeedData(db);
  const adverts = await db
    .collection("advertisements")
    .find({ active: true })
    .sort({ sort_order: 1, created_at: -1 })
    .project({
      _id: 0,
      id: { $toString: "$_id" },
      title: 1,
      content: 1,
      link_url: 1,
      image_items: 1,
      image_urls: 1,
      image_url: 1,
      sort_order: 1,
      active: 1,
      created_at: 1,
    })
    .toArray();
  return toSerializable(adverts.map(normalizeAdvert));
});

export const adminListAdverts = createServerFn({ method: "POST" })
  .validator((data: unknown) => adminInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const adverts = await db
      .collection("advertisements")
      .find({})
      .sort({ sort_order: 1, created_at: -1 })
      .project({
        _id: 0,
        id: { $toString: "$_id" },
        title: 1,
        content: 1,
        link_url: 1,
        image_items: 1,
        image_urls: 1,
        image_url: 1,
        sort_order: 1,
        active: 1,
        created_at: 1,
      })
      .toArray();
    return toSerializable(adverts.map(normalizeAdvert));
  });

export const listAgencies = createServerFn({ method: "GET" }).handler(async () => {
  const db = await getDb();
  await ensureSeedData(db);
  return toSerializable(
    await db
      .collection("bus_agencies")
      .find({ active: true })
      .sort({ name: 1 })
      .project({
        _id: 0,
        id: { $toString: "$_id" },
        name: 1,
        description: 1,
        phone: 1,
        head_office: 1,
        destinations: 1,
      })
      .toArray(),
  );
});

export const listAgencyRoutes = createServerFn({ method: "GET" }).handler(async () => {
  const db = await getDb();
  await ensureSeedData(db);
  return toSerializable(
    await db
      .collection("bus_routes")
      .find({ active: true })
      .sort({ travel_date: 1, departure_time: 1 })
      .project({
        _id: 0,
        id: { $toString: "$_id" },
        operator: 1,
        origin: 1,
        destination: 1,
        travel_date: 1,
        departure_time: 1,
        arrival_time: 1,
        price_rwf: 1,
        total_seats: 1,
        active: 1,
        show_on_home: 1,
      })
      .toArray(),
  );
});

export const createAgency = createServerFn({ method: "POST" })
  .validator((data: unknown) => agencyCreateInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    await db.collection("bus_agencies").insertOne({
      name: data.name,
      description: data.description || null,
      phone: data.phone || null,
      head_office: data.headOffice || null,
      destinations: data.destinations,
      active: data.active,
      created_at: new Date(),
    });
    return { ok: true };
  });

export const updateAgency = createServerFn({ method: "POST" })
  .validator((data: unknown) => agencyUpdateInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const payload: Record<string, unknown> = {};

    if (data.name !== undefined) payload.name = data.name;
    if (data.description !== undefined) payload.description = data.description || null;
    if (data.phone !== undefined) payload.phone = data.phone || null;
    if (data.headOffice !== undefined) payload.head_office = data.headOffice || null;
    if (data.destinations !== undefined) payload.destinations = data.destinations;
    if (data.active !== undefined) payload.active = data.active;

    const { ObjectId } = await import("mongodb");
    const agencyId = String(data.agencyId).trim();
    const query = ObjectId.isValid(agencyId)
      ? { _id: new ObjectId(agencyId) }
      : { $or: [{ _id: agencyId }, { id: agencyId }] };

    const result = await db.collection("bus_agencies").updateOne(query as Record<string, unknown>, { $set: payload });
    if (result.matchedCount === 0) throw new Error("Agency not found");
    return { ok: true };
  });

export const deleteAgency = createServerFn({ method: "POST" })
  .validator((data: unknown) => agencyIdInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const { ObjectId } = await import("mongodb");
    const agencyId = String(data.agencyId).trim();

    const query = ObjectId.isValid(agencyId)
      ? { _id: new ObjectId(agencyId) }
      : { $or: [{ _id: agencyId }, { id: agencyId }] };

    const result = await db.collection("bus_agencies").deleteOne(query as Record<string, unknown>);
    if (result.deletedCount === 0) throw new Error("Agency not found");
    return { ok: true };
  });

export const createRoute = createServerFn({ method: "POST" })
  .validator((data: unknown) => routeCreateInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    await db.collection("bus_routes").insertOne({
      operator: data.operator,
      origin: data.origin,
      destination: data.destination,
      travel_date: data.travelDate,
      departure_time: data.departureTime,
      arrival_time: data.arrivalTime,
      price_rwf: data.priceRwf,
      total_seats: data.totalSeats,
      active: data.active,
      show_on_home: Boolean(data.showOnHome),
      created_at: new Date(),
      updated_at: new Date(),
    });
    return { ok: true };
  });

export const updateRoute = createServerFn({ method: "POST" })
  .validator((data: unknown) => routeUpdateInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const payload: Record<string, unknown> = {};

    if (data.operator !== undefined) payload.operator = data.operator;
    if (data.origin !== undefined) payload.origin = data.origin;
    if (data.destination !== undefined) payload.destination = data.destination;
    if (data.travelDate !== undefined) payload.travel_date = data.travelDate;
    if (data.departureTime !== undefined) payload.departure_time = data.departureTime;
    if (data.arrivalTime !== undefined) payload.arrival_time = data.arrivalTime;
    if (data.priceRwf !== undefined) payload.price_rwf = data.priceRwf;
    if (data.totalSeats !== undefined) payload.total_seats = data.totalSeats;
    if (data.active !== undefined) payload.active = data.active;
    if (data.showOnHome !== undefined) payload.show_on_home = data.showOnHome;

    const { ObjectId } = await import("mongodb");
    const routeId = String(data.routeId).trim();
    const query = ObjectId.isValid(routeId)
      ? { _id: new ObjectId(routeId) }
      : { $or: [{ _id: routeId }, { id: routeId }] };

    const result = await db.collection("bus_routes").updateOne(query as Record<string, unknown>, {
      $set: { ...payload, updated_at: new Date() },
    });
    if (result.matchedCount === 0) throw new Error("Route not found");
    return { ok: true };
  });

export const deleteRoute = createServerFn({ method: "POST" })
  .validator((data: unknown) => routeIdInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const { ObjectId } = await import("mongodb");
    const routeId = String(data.routeId).trim();
    const query = ObjectId.isValid(routeId)
      ? { _id: new ObjectId(routeId) }
      : { $or: [{ _id: routeId }, { id: routeId }] };

    const result = await db.collection("bus_routes").deleteOne(query as Record<string, unknown>);
    if (result.deletedCount === 0) throw new Error("Route not found");
    return { ok: true };
  });

export const updateRoutePrice = createServerFn({ method: "POST" })
  .validator((data: unknown) => routePriceUpdateInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const result = await db.collection("bus_routes").updateOne(
      { _id: await toObjectId(data.routeId) },
      { $set: { price_rwf: data.priceRwf, updated_at: new Date() } },
    );
    if (result.matchedCount === 0) throw new Error("Route not found");
    return { ok: true };
  });

export const createAdvert = createServerFn({ method: "POST" })
  .validator((data: unknown) => advertCreateInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const imageItems = (data.imageItems ?? []).map((item: { url: string; caption?: string }) => ({
      url: item.url,
      caption: item.caption ?? "",
    }));
    const imageUrls = imageItems.map((item) => item.url);
    await db.collection("advertisements").insertOne({
      title: data.title,
      content: data.content || data.title || null,
      link_url: data.linkUrl || null,
      image_items: imageItems,
      image_urls: imageUrls,
      image_url: imageUrls[0] || null,
      sort_order: 0,
      active: true,
      created_at: new Date(),
    });
    return { ok: true };
  });

export const updateAdvert = createServerFn({ method: "POST" })
  .validator((data: unknown) => advertUpdateInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const payload: Record<string, unknown> = {};

    if (data.title !== undefined) payload.title = data.title;
    if (data.content !== undefined) payload.content = data.content || null;
    if (data.linkUrl !== undefined) payload.link_url = data.linkUrl || null;

    await db.collection("advertisements").updateOne({ _id: await toObjectId(data.advertId) }, { $set: payload });
    return { ok: true };
  });

export const setAdvertActive = createServerFn({ method: "POST" })
  .validator((data: unknown) => advertToggleInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const result = await db.collection("advertisements").updateOne(
      { _id: toObjectId(data.advertId) },
      { $set: { active: data.active } },
    );
    if (result.matchedCount === 0) throw new Error("Advert not found");
    return { ok: true };
  });

export const deleteAdvert = createServerFn({ method: "POST" })
  .validator((data: unknown) => advertIdInput.parse(data))
  .handler(async ({ data }) => {
    checkAdmin(data);
    const db = await getDb();
    const { ObjectId } = await import("mongodb");
    const advertId = String(data.advertId).trim();

    const query = ObjectId.isValid(advertId)
      ? { _id: new ObjectId(advertId) }
      : { $or: [{ _id: advertId }, { id: advertId }] };

    const result = await db.collection("advertisements").deleteOne(query as Record<string, unknown>);
    if (result.deletedCount === 0) {
      throw new Error("Advert not found");
    }

    return { ok: true };
  });
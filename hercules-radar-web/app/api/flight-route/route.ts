import { NextRequest, NextResponse } from "next/server";
import { getOpenSkyAccessToken } from "@/lib/opensky-auth";
import { DEMO_ROUTES } from "@/lib/demo-routes";

export async function GET(request: NextRequest) {
  const icao24 = request.nextUrl.searchParams.get("icao24");

  if (!icao24) {
    return NextResponse.json({ error: "Missing icao24" }, { status: 400 });
  }

  try {
    const token = await getOpenSkyAccessToken();
    const nowSeconds = Math.floor(Date.now() / 1000 / 3600) * 3600;
    const beginSeconds = nowSeconds - 24 * 60 * 60;

    const controller = new AbortController();
    const fetchTimeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(
      `https://opensky-network.org/api/flights/aircraft?icao24=${icao24}&begin=${beginSeconds}&end=${nowSeconds}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: 3600 },
        signal: controller.signal,
      },
    );

    clearTimeout(fetchTimeout);

    if (!response.ok) {
      /* OpenSky returned an error; fall back to demo route if available */
      const demoRoute = DEMO_ROUTES[icao24] ?? null;
      return NextResponse.json({ route: demoRoute });
    }

    const flights = await response.json();

    if (!Array.isArray(flights) || flights.length === 0) {
      const demoRoute = DEMO_ROUTES[icao24] ?? null;
      return NextResponse.json({ route: demoRoute });
    }

    const latest = flights[flights.length - 1];

    return NextResponse.json({
      route: {
        origin: latest.estDepartureAirport ?? null,
        destination: latest.estArrivalAirport ?? null,
      },
    });
  } catch (fetchError) {
    console.warn("[/api/flight-route] OpenSky unreachable, checking demo routes:", fetchError);

    /* Graceful fallback: serve demo route so the card shows something */
    const demoRoute = DEMO_ROUTES[icao24] ?? null;
    return NextResponse.json({ route: demoRoute });
  }
}
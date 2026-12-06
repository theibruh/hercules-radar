/* Realistic route data for each demo flight so the UI shows
   origin/destination even when OpenSky is unreachable on Vercel.
   Keyed by icao24 hex to match the demo flights in demo-flights.ts */

type DemoRouteEntry = {
  origin: string;
  destination: string;
};

export const DEMO_ROUTES: Record<string, DemoRouteEntry> = {
  "7c6db5": { origin: "YSSY", destination: "YMML" },   // QFA438  SYD → MEL
  "7c4ee1": { origin: "YMML", destination: "YSSY" },   // VOZ831  MEL → SYD (on ground)
  "7c151e": { origin: "YSCB", destination: "YBBN" },   // JST604  CBR → BNE
  "7c6b2a": { origin: "YSSY", destination: "NZAA" },   // QFA73   SYD → AKL
  "7c1a2f": { origin: "YWLM", destination: "YSNW" },   // RXA2341 WLM → NOW (regional)
  "7c3f08": { origin: "YBBN", destination: "YSSY" },   // VOZ1174 BNE → SYD
  "7c0569": { origin: "NZAA", destination: "YSSY" },   // ANZ247  AKL → SYD
  "7c6db9": { origin: "YMML", destination: "YBBN" },   // QFA501  MEL → BNE
};
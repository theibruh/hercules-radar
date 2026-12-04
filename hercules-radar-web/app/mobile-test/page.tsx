import FlightCard from "@/components/FlightCard";
import { Flight } from "@/types/flight";

const SAMPLE_FLIGHTS: Flight[] = [
  {
    icao24: "7c6b2a",
    callsign: "QFA12",
    country: "Australia",
    longitude: 151.2093,
    latitude: -33.8688,
    altitude: 11582,
    onGround: false,
    speed: 231,
    heading: 87,
    squawk: "2000",
    category: 3,
  },
  {
    icao24: "a1b2c3",
    callsign: "JST455",
    country: "Australia",
    longitude: 144.9631,
    latitude: -37.8136,
    altitude: 3200,
    onGround: false,
    speed: 142,
    heading: 210,
    squawk: "7700",
    category: 3,
  },
  {
    icao24: "d4e5f6",
    callsign: null,
    country: "Australia",
    longitude: null,
    latitude: null,
    altitude: null,
    onGround: true,
    speed: null,
    heading: null,
    squawk: null,
    category: null,
  },
];

export default function MobileTestPage() {
  return (
    <main className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-3">
        <p className="text-text-muted text-lg lg:text-base">
          Temporary test page; fake flight data, no API calls.
        </p>
        {SAMPLE_FLIGHTS.map((flight) => (
          <FlightCard key={flight.icao24} flightData={flight} />
        ))}
      </div>
    </main>
  );
}
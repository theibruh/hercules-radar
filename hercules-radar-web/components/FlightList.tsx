"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import FlightCard from "@/components/FlightCard";
import { Flight } from "@/types/flight";

const REFRESH_INTERVAL_MS = 30_000;

type FlightListProps = {
  region: string;
  initialFlights: Flight[];
  initialTimestamp: string;
};

export default function FlightList({
  region,
  initialFlights,
  initialTimestamp,
}: FlightListProps) {
  const [flights, setFlights] = useState(initialFlights);
  const [timestamp, setTimestamp] = useState(initialTimestamp);
  const urlSearchParams = useSearchParams();

  /* Local search state driven by the custom "hercules-search-update"
     event from Navbar. This avoids depending on router.push which
     triggers server navigation and the loading.tsx spinner. */
  const [searchQuery, setSearchQuery] = useState(
    (urlSearchParams.get("search") ?? "").toLowerCase(),
  );

  useEffect(() => {
    function syncSearchFromUrl() {
      const freshParams = new URLSearchParams(window.location.search);
      setSearchQuery((freshParams.get("search") ?? "").toLowerCase());
    }

    window.addEventListener("hercules-search-update", syncSearchFromUrl);
    return () =>
      window.removeEventListener("hercules-search-update", syncSearchFromUrl);
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/flights?region=${region}`, {
          cache: "no-store",
        });
        if (!res.ok) return;

        const data = await res.json();
        setFlights(data.flights);
        setTimestamp(data.timestamp);
      } catch {
        // Keep showing the last known data if a refresh fails.
      }
    }, REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [region]);

  const visibleFlights = searchQuery
    ? flights.filter((flight) =>
        (flight.callsign ?? "").toLowerCase().includes(searchQuery),
      )
    : flights;

  return (
    <>
      <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:justify-between text-[11px] text-text-muted uppercase tracking-widest border-b border-border-subtle pb-3 mb-2">
        <span>
          Region:{" "}
          <span className="text-text-primary font-bold">
            {region.replace("_", " ")}
          </span>
        </span>
        <span>{visibleFlights.length} flights tracked</span>
        <span>
          Last updated: <span className="text-success">{timestamp}</span>
        </span>
      </div>

      {visibleFlights.length === 0 ? (
        <p className="text-center text-danger/40 text-base">
          {searchQuery
            ? `No flights matching "${searchQuery}" in this region.`
            : "No flights found or API unavailable."}
        </p>
      ) : (
        visibleFlights.map((flight) => (
          <FlightCard key={flight.icao24} flightData={flight} />
        ))
      )}
    </>
  );
}
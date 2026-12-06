"use client";

import { useState } from "react";
import { Flight } from "@/types/flight";
import dynamic from "next/dynamic";
import AircraftPhoto from "@/components/AircraftPhoto";
import FlightRoute from "@/components/FlightRoute";
import { getCategoryLabel } from "@/lib/aircraftCategory";
import { useAiChat } from "@/contexts/AiChatContext";

const FlightMap = dynamic(() => import("@/components/FlightMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-55 rounded-lg bg-surface-card border border-border-subtle flex items-center justify-center text-text-muted text-[11px] animate-pulse">
      Loading map...
    </div>
  ),
});

type FlightCardProps = {
  flightData: Flight;
};

export default function FlightCard({ flightData }: FlightCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [registration, setRegistration] = useState<string | null>(null);
  const [aircraftModel, setAircraftModel] = useState<{
    manufacturer: string | null;
    type: string | null;
  } | null>(null);
  const { openChat } = useAiChat();

  const isEmergency = ["7700", "7600", "7500"].includes(
    flightData.squawk ?? "",
  );

  const altitudeFt = flightData.altitude
    ? Math.round(flightData.altitude * 3.28084).toLocaleString()
    : "N/A";

  const speedKts = flightData.speed
    ? Math.round(flightData.speed * 1.94384)
    : null;

  const callsign = flightData.callsign?.trim() || "N/A";

  // Build enriched flight data that includes aircraft info from hexdb/planespotters
  // so the AI assistant knows the actual aircraft model instead of guessing
  const buildEnrichedFlight = () => {
    const enriched: Record<string, unknown> = { ...flightData };
    if (registration) enriched.registration = registration;
    if (aircraftModel?.manufacturer) enriched.aircraftManufacturer = aircraftModel.manufacturer;
    if (aircraftModel?.type) enriched.aircraftType = aircraftModel.type;
    return enriched;
  };

  return (
    <div
      onClick={() => setIsExpanded(!isExpanded)}
      className={`
        w-full rounded-xl border cursor-pointer
        backdrop-blur-md
        transition-all duration-200
        ${
          isEmergency
            ? "border-danger/40 bg-danger-wash shadow-[0_0_14px_rgba(239,68,68,0.2)]"
            : isExpanded
              ? "border-accent/60 bg-surface-card-hover shadow-[0_0_18px_rgba(249,115,22,0.18)]"
              : "border-border-subtle bg-surface-card hover:border-accent/40 hover:shadow-[0_0_14px_rgba(249,115,22,0.14)]"
        }
      `}
    >
      {/* Main row: wraps on mobile so squawk badge stays visible */}
      <div className="flex flex-wrap items-center px-4 sm:px-6 py-4 gap-y-3">
        {/* Top section: callsign, route, altitude */}
        <div className="flex items-center gap-0 w-full sm:w-auto sm:flex-1">
          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
              Callsign
            </p>
            <p
              className={`font-mono font-bold text-[15px] tracking-wide ${isEmergency ? "text-danger" : "text-accent-strong"}`}
            >
              {callsign}
            </p>
          </div>

          <div className="w-px self-stretch bg-border-subtle mx-3" />

          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
              Route
            </p>
            <FlightRoute icao24={flightData.icao24} />
          </div>

          <div className="w-px self-stretch bg-border-subtle mx-3" />

          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
              Altitude
            </p>
            <p className="font-mono text-[13px] text-text-primary">
              {altitudeFt} ft
            </p>
          </div>
        </div>

        {/* Bottom section on mobile: speed, heading, squawk */}
        <div className="flex items-center gap-0 w-full sm:w-auto sm:flex-1">
          <div className="hidden sm:block w-px self-stretch bg-border-subtle mx-3" />

          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
              Speed
            </p>
            <p className="font-mono text-[13px] text-text-primary">
              {speedKts ? `${speedKts} kts` : "N/A"}
            </p>
          </div>

          <div className="w-px self-stretch bg-border-subtle mx-3" />

          <div className="flex-1">
            <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
              Heading
            </p>
            <p className="font-mono text-[13px] text-text-primary">
              {flightData.heading ? `${flightData.heading}°` : "N/A"}
            </p>
          </div>

          <div className="w-px self-stretch bg-border-subtle mx-3" />

          <div className="flex-shrink-0 flex items-center gap-2">
            <span className="font-mono text-[11px] text-text-secondary bg-surface-card-hover border border-border-subtle rounded-md px-2 py-1">
              {flightData.squawk || "N/A"}
            </span>
            {isEmergency && (
              <span className="text-[11px] text-danger font-bold bg-danger/15 border border-danger/40 rounded-md px-2 py-1">
                MAYDAY
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Expanded panel: stacks vertically on mobile, three columns on desktop */}
      {isExpanded && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="border-t border-border-subtle px-4 sm:px-6 py-4 flex flex-col md:flex-row gap-4 md:gap-0"
        >
          {/* Photo + registration section */}
          <div className="w-full md:flex-1 flex flex-col gap-2">
            <AircraftPhoto
              icao24={flightData.icao24}
              onRegistration={setRegistration}
              onAircraftModel={setAircraftModel}
            />
            <div className="flex gap-6 md:flex-col md:gap-2">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
                  Registration
                </p>
                <p className="font-mono text-[13px] text-text-primary">
                  {registration ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
                  Aircraft Model
                </p>
                <p className="font-mono text-[13px] text-text-primary">
                  {aircraftModel?.manufacturer ?? "—"}{" "}
                  {aircraftModel?.type ?? "—"}
                </p>
              </div>
            </div>
            <p className="text-[9px] text-text-muted">
              Photo via{" "}
              <a
                href="https://www.planespotters.net"
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-accent-strong/50 hover:text-accent-strong transition-colors"
              >
                planespotters.net
              </a>
            </p>
          </div>

          {/* Divider: horizontal on mobile, vertical on desktop */}
          <div className="w-full h-px md:w-px md:h-auto md:self-stretch bg-border-subtle md:mx-4" />

          {/* Map + coordinate data section */}
          <div className="w-full md:flex-1 flex flex-col gap-3">
            {flightData.latitude && flightData.longitude ? (
              <FlightMap
                latitude={flightData.latitude}
                longitude={flightData.longitude}
                heading={flightData.heading ?? 0}
                speed={flightData.speed}
                onGround={flightData.onGround}
              />
            ) : (
              <div className="w-full h-55 rounded-lg bg-surface-card border border-border-subtle flex items-center justify-center text-text-muted text-[11px]">
                No position data
              </div>
            )}
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
                  Latitude
                </p>
                <p className="font-mono text-text-primary">
                  {flightData.latitude ?? "N/A"}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
                  Longitude
                </p>
                <p className="font-mono text-text-primary">
                  {flightData.longitude ?? "N/A"}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
                  On ground
                </p>
                <p className="font-mono text-text-primary">
                  {flightData.onGround ? "Yes" : "No"}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-muted mb-0.5">
                  Category
                </p>
                <p className="font-mono text-text-primary">
                  {getCategoryLabel(flightData.category) ?? "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Divider: horizontal on mobile, vertical on desktop */}
          <div className="w-full h-px md:w-px md:h-auto md:self-stretch bg-border-subtle md:mx-4" />

          {/* AI assistant button section */}
          <div className="w-full md:flex-1 flex flex-col items-center justify-center gap-3 py-2 md:py-0">
            <p className="text-[10px] uppercase tracking-widest text-text-muted">
              AI Assistant
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                openChat(buildEnrichedFlight() as Flight);
              }}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-accent-strong text-[12px] bg-accent-wash border border-accent-strong/35 hover:bg-accent-strong/18 hover:border-accent-strong/60 hover:shadow-[0_0_12px_rgba(249,115,22,0.15)] transition-all duration-200"
            >
              ✦ Ask Hercules Goose about {callsign}
            </button>
            <p className="text-[10px] text-text-muted text-center leading-relaxed">
              Route info, aircraft type,
              <br />
              airline details and more
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
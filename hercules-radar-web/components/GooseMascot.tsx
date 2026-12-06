"use client";

type GooseMascotProps = {
  state: "idle" | "thinking" | "funfact";
  size?: number;
};

export default function GooseMascot({ state, size = 72 }: GooseMascotProps) {
  /* 6px grid pixel art goose
     Each rect is one "pixel" at 6x6 in a 78x72 viewBox
     States change specific pixels: eyes, beak, wing, extras */

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 78 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: "block" }}
    >
      {/* Inline keyframes */}
      <style>{`
        @keyframes herculesPixelBob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-2px); }
        }
        @keyframes herculesPixelBlink {
          0%, 42%, 46%, 100% { opacity: 1; }
          44% { opacity: 0; }
        }
        @keyframes herculesPixelThinkDot {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 1; }
        }
        @keyframes herculesPixelWing {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        @keyframes herculesPixelExclaim {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>

      <g
        style={{
          animation:
            state === "idle"
              ? "herculesPixelBob 2.5s ease-in-out infinite"
              : undefined,
        }}
      >
        {/* ===== HEAD ===== */}
        <rect x="30" y="0" width="6" height="6" fill="#F5F0E6" />
        <rect x="36" y="0" width="6" height="6" fill="#F5F0E6" />
        <rect x="42" y="0" width="6" height="6" fill="#F5F0E6" />
        <rect x="24" y="6" width="6" height="6" fill="#F5F0E6" />
        <rect x="30" y="6" width="6" height="6" fill="#F5F0E6" />
        <rect x="36" y="6" width="6" height="6" fill="#F5F0E6" />
        <rect x="42" y="6" width="6" height="6" fill="#F5F0E6" />
        <rect x="48" y="6" width="6" height="6" fill="#F5F0E6" />

        {/* ===== EYES ===== */}
        {state === "thinking" ? (
          /* Thinking: eyes look up (shifted up one row) */
          <>
            <rect x="30" y="0" width="6" height="6" fill="#2C2C2A" />
            <rect x="42" y="0" width="6" height="6" fill="#2C2C2A" />
          </>
        ) : (
          /* Normal + funfact: eyes in standard position with blink */
          <g
            style={{
              animation: "herculesPixelBlink 4s ease-in-out infinite",
            }}
          >
            <rect x="30" y="6" width="6" height="6" fill="#2C2C2A" />
            <rect x="42" y="6" width="6" height="6" fill="#2C2C2A" />
          </g>
        )}

        {/* ===== BEAK ===== */}
        <rect x="30" y="12" width="6" height="6" fill="#F5F0E6" />
        <rect x="36" y="12" width="6" height="6" fill="#F0993C" />
        <rect x="42" y="12" width="6" height="6" fill="#F5F0E6" />

        {state === "funfact" && (
          /* Open beak: extra orange pixel below */
          <rect x="36" y="18" width="6" height="6" fill="#D4820A" />
        )}

        {/* ===== NECK ===== */}
        <rect x="30" y="18" width="6" height="6" fill="#F5F0E6" />
        <rect x="36" y="18" width="6" height="6" fill={state === "funfact" ? "#D4820A" : "#F5F0E6"} />
        <rect x="42" y="18" width="6" height="6" fill="#F5F0E6" />
        <rect x="30" y="24" width="6" height="6" fill="#F5F0E6" />
        <rect x="36" y="24" width="6" height="6" fill="#F5F0E6" />
        <rect x="42" y="24" width="6" height="6" fill="#F5F0E6" />

        {/* ===== BODY ===== */}
        <rect x="18" y="30" width="6" height="6" fill="#F5F0E6" />
        <rect x="24" y="30" width="6" height="6" fill="#F5F0E6" />
        <rect x="30" y="30" width="6" height="6" fill="#F5F0E6" />
        <rect x="36" y="30" width="6" height="6" fill="#F5F0E6" />
        <rect x="42" y="30" width="6" height="6" fill="#F5F0E6" />
        <rect x="48" y="30" width="6" height="6" fill="#F5F0E6" />
        <rect x="54" y="30" width="6" height="6" fill="#F5F0E6" />

        {/* Wings (left and right) */}
        <g
          style={{
            animation:
              state === "funfact"
                ? "herculesPixelWing 0.4s ease-in-out infinite"
                : undefined,
          }}
        >
          <rect x="12" y="36" width="6" height="6" fill="#E8E0D0" />
          <rect x="60" y="36" width="6" height="6" fill="#E8E0D0" />
          <rect x="12" y="42" width="6" height="6" fill="#E8E0D0" />
          <rect x="60" y="42" width="6" height="6" fill="#E8E0D0" />
        </g>

        {/* Body middle rows */}
        <rect x="18" y="36" width="6" height="6" fill="#F5F0E6" />
        <rect x="24" y="36" width="6" height="6" fill="#F5F0E6" />
        <rect x="30" y="36" width="6" height="6" fill="#FFFFFF" />
        <rect x="36" y="36" width="6" height="6" fill="#FFFFFF" />
        <rect x="42" y="36" width="6" height="6" fill="#FFFFFF" />
        <rect x="48" y="36" width="6" height="6" fill="#F5F0E6" />
        <rect x="54" y="36" width="6" height="6" fill="#F5F0E6" />

        <rect x="18" y="42" width="6" height="6" fill="#F5F0E6" />
        <rect x="24" y="42" width="6" height="6" fill="#F5F0E6" />
        <rect x="30" y="42" width="6" height="6" fill="#FFFFFF" />
        <rect x="36" y="42" width="6" height="6" fill="#FFFFFF" />
        <rect x="42" y="42" width="6" height="6" fill="#FFFFFF" />
        <rect x="48" y="42" width="6" height="6" fill="#F5F0E6" />
        <rect x="54" y="42" width="6" height="6" fill="#F5F0E6" />

        {/* Body bottom row */}
        <rect x="18" y="48" width="6" height="6" fill="#F5F0E6" />
        <rect x="24" y="48" width="6" height="6" fill="#F5F0E6" />
        <rect x="30" y="48" width="6" height="6" fill="#F5F0E6" />
        <rect x="36" y="48" width="6" height="6" fill="#F5F0E6" />
        <rect x="42" y="48" width="6" height="6" fill="#F5F0E6" />
        <rect x="48" y="48" width="6" height="6" fill="#F5F0E6" />
        <rect x="54" y="48" width="6" height="6" fill="#F5F0E6" />

        {/* Tail feather pixels */}
        <rect x="6" y="42" width="6" height="6" fill="#E0D8C8" />
        <rect x="66" y="42" width="6" height="6" fill="#E0D8C8" />

        {/* ===== FEET ===== */}
        {/* Left leg (ankle at x=24, toes at x=18,24,30) */}
        <rect x="24" y="54" width="6" height="6" fill="#F0993C" />
        <rect x="18" y="60" width="6" height="6" fill="#F0993C" />
        <rect x="24" y="60" width="6" height="6" fill="#F0993C" />
        <rect x="30" y="60" width="6" height="6" fill="#F0993C" />
        {/* Right leg (ankle at x=48, toes at x=42,48,54) mirrored around center */}
        <rect x="48" y="54" width="6" height="6" fill="#F0993C" />
        <rect x="42" y="60" width="6" height="6" fill="#F0993C" />
        <rect x="48" y="60" width="6" height="6" fill="#F0993C" />
        <rect x="54" y="60" width="6" height="6" fill="#F0993C" />

        {/* ===== STATE EXTRAS ===== */}

        {/* Thinking: three animated dots to the right */}
        {state === "thinking" && (
          <>
            <rect
              x="66" y="6" width="4" height="4" rx="1" fill="#F0993C"
              style={{ animation: "herculesPixelThinkDot 1.2s ease-in-out infinite" }}
            />
            <rect
              x="66" y="16" width="4" height="4" rx="1" fill="#F0993C"
              style={{ animation: "herculesPixelThinkDot 1.2s ease-in-out 0.3s infinite" }}
            />
            <rect
              x="66" y="26" width="4" height="4" rx="1" fill="#F0993C"
              style={{ animation: "herculesPixelThinkDot 1.2s ease-in-out 0.6s infinite" }}
            />
          </>
        )}

        {/* Fun fact: exclamation pixel above head */}
        {state === "funfact" && (
          <g style={{ animation: "herculesPixelExclaim 0.8s ease-in-out infinite" }}>
            <rect x="54" y="0" width="4" height="8" rx="1" fill="#F0993C" />
            <rect x="54" y="10" width="4" height="4" rx="1" fill="#F0993C" />
          </g>
        )}
      </g>
    </svg>
  );
}

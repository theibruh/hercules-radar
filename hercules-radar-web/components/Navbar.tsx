"use client";

import { useTheme } from "@/components/ThemeProvider";
import Image from "next/image";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import RegionSelector from "@/components/RegionSelector";
import AuthCard from "@/components/AuthCard";
import { useUser } from "@/hooks/useUser";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useEffect, useState } from "react";

/* Dispatches a client only URL update so FlightList can filter
   without triggering a full server navigation (which causes the
   loading.tsx spinner and re fetches flights unnecessarily). */
function emitSearchChange(value: string) {
  const freshParams = new URLSearchParams(window.location.search);
  if (value) {
    freshParams.set("search", value);
  } else {
    freshParams.delete("search");
  }
  window.history.replaceState(null, "", `/?${freshParams.toString()}`);
  window.dispatchEvent(new Event("hercules-search-update"));
}

export default function Navbar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const selectedRegion = searchParams.get("region") ?? "australia";
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState<boolean>(false);
  const [showAuth, setShowAuth] = useState(false);
  const [justVerified, setJustVerified] = useState(false);
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const errorCode = searchParams.get("error_code");
    if (errorCode === "otp_expired") {
      setJustVerified(true);
      setShowAuth(true);
      router.replace(pathname);
    }
  }, [searchParams, pathname, router]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setSigningOut(false);
    setConfirmingSignOut(false);
  }

  const displayName = user?.user_metadata?.display_name ?? "Account";
  const initial = displayName.charAt(0).toUpperCase();

  const avatar = (
    <div className="w-8 h-8 rounded-full bg-accent-strong flex items-center justify-center flex-shrink-0">
      <span className="font-heading text-surface-page text-[13px] font-bold">
        {initial}
      </span>
    </div>
  );

  const navLinks = (
    <>
      <Link
        href="/"
        className={`font-heading text-[12px] font-semibold tracking-[0.2em] uppercase transition-colors duration-200 ${
          pathname === "/"
            ? "text-accent"
            : "text-text-muted hover:text-text-hover"
        }`}
      >
        Home
      </Link>
      <Link
        href="/logbook"
        className={`font-heading text-[12px] font-semibold tracking-[0.2em] uppercase transition-colors duration-200 ${
          pathname === "/logbook"
            ? "text-accent"
            : "text-text-muted hover:text-text-hover"
        }`}
      >
        Logbook
      </Link>
      <Link
        href="/about"
        className={`font-heading text-[12px] font-semibold tracking-[0.2em] uppercase transition-colors duration-200 ${
          pathname === "/about"
            ? "text-accent"
            : "text-text-muted hover:text-text-hover"
        }`}
      >
        About
      </Link>
    </>
  );

  const renderThemeToggle = (clipId: string) => (
    <button
      onClick={toggleTheme}
      aria-label="Toggle light/dark mode"
      className="w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer"
    >
      <svg width="28" height="33" viewBox="0 0 22 26">
        <defs>
          <clipPath id={clipId}>
            <rect x="4" y="4" width="14" height="18" rx="4" />
          </clipPath>
        </defs>
        <rect
          x="1.75"
          y="1.75"
          width="18.5"
          height="22.5"
          rx="5.5"
          fill="var(--color-surface-panel)"
          stroke="var(--color-accent-frame)"
          strokeWidth="2.5"
        />
        <g clipPath={`url(#${clipId})`}>
          <rect
            x="4"
            y="4"
            width="14"
            height="18"
            fill="var(--color-accent)"
            style={{
              transform:
                mounted && theme === "dark" ? "scaleY(1)" : "scaleY(0.06)",
              transformOrigin: "11px 4px",
              transition: "transform 0.45s ease",
            }}
          />
        </g>
      </svg>
    </button>
  );

  const signInButton = (
    <div className="relative group">
      <span className="pointer-events-none absolute -top-0.5 -left-0.5 w-[5px] h-[5px] border-t-[1.5px] border-l-[1.5px] border-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <span className="pointer-events-none absolute -top-0.5 -right-0.5 w-[5px] h-[5px] border-t-[1.5px] border-r-[1.5px] border-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <span className="pointer-events-none absolute -bottom-0.5 -left-0.5 w-[5px] h-[5px] border-b-[1.5px] border-l-[1.5px] border-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-[5px] h-[5px] border-b-[1.5px] border-r-[1.5px] border-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <button
        onClick={() => setShowAuth(true)}
        className="font-heading relative bg-transparent border border-border-interactive text-text-hover text-[12px] font-semibold tracking-wide px-4 md:px-5 py-1.5 rounded-sm cursor-pointer transition-all duration-300 group-hover:text-accent group-hover:border-accent/40"
      >
        SIGN IN
      </button>
    </div>
  );

  const signedInControlsDesktop = (
    <div className="flex items-center gap-3">
      {avatar}
      <span className="font-heading text-text-hover text-[12px] font-semibold tracking-wide">
        {displayName}
      </span>
      {confirmingSignOut ? (
        <div className="flex items-center gap-2">
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="font-heading bg-danger text-surface-panel text-[11px] font-bold tracking-wide px-3 py-1.5 rounded-sm disabled:opacity-50 transition-opacity"
          >
            {signingOut ? "..." : "Confirm"}
          </button>
          <button
            onClick={() => setConfirmingSignOut(false)}
            className="font-heading text-text-muted text-[11px] tracking-wide border border-border-interactive hover:text-text-hover hover:border-border-strong px-3 py-1.5 rounded-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirmingSignOut(true)}
          className="font-heading text-text-muted text-[11px] tracking-wide border border-border-interactive hover:text-danger hover:border-danger/50 px-3 py-1.5 rounded-sm transition-colors cursor-pointer"
        >
          Sign out
        </button>
      )}
    </div>
  );

  /* Desktop search bar: uses emitSearchChange instead of router.push */
  const searchBar = (
    <input
      type="text"
      placeholder="Search callsign"
      defaultValue={searchParams.get("search") ?? ""}
      onChange={(e) => emitSearchChange(e.target.value)}
      className="font-heading bg-transparent border-0 border-b border-border-interactive outline-none text-text-primary text-base font-medium tracking-wide w-full placeholder:text-text-muted pb-1 focus:border-accent transition-colors duration-200"
    />
  );

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-40 bg-surface-nav/95 backdrop-blur-md border-b border-border-subtle">
        {/* Top row */}
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 md:px-6 py-3">
          <div className="flex items-center gap-10 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 md:gap-3 min-w-0 cursor-pointer active:opacity-70 md:hover:opacity-80 transition-opacity"
            >
              <div className="relative w-10 h-10 md:w-11 md:h-11 flex-shrink-0">
                <Image
                  src="/SpruceGoose-transparent.png"
                  alt="Hercules Radar"
                  fill
                  sizes="44px"
                  className="object-contain"
                />
              </div>
              <span className="text-text-primary font-heading font-bold text-sm md:text-xl tracking-wider md:tracking-widest whitespace-nowrap">
                HERCULES RADAR
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-6">{navLinks}</div>
          </div>

          {/* Desktop right side */}
          <div className="hidden md:flex items-center gap-5">
            <div className="flex flex-col gap-1 w-[150px]">
              <div className="flex gap-[3px] mb-[3px]">
                <span className="w-px h-[3px] bg-border-interactive" />
                <span className="w-px h-[5px] bg-text-faint" />
                <span className="w-px h-[3px] bg-border-interactive" />
                <span className="w-px h-[5px] bg-text-faint" />
                <span className="w-px h-[3px] bg-border-interactive" />
                <span className="w-px h-[5px] bg-text-faint" />
                <span className="w-px h-[3px] bg-border-interactive" />
              </div>
              {searchBar}
            </div>

            <RegionSelector selectedRegion={selectedRegion} compact />

            <div className="flex items-center gap-3 ml-8">
              {renderThemeToggle("shutter-clip-desktop")}
              {mounted && user ? signedInControlsDesktop : signInButton}
            </div>
          </div>

          {/* Mobile right side */}
          <div className="flex md:hidden items-center gap-1.5 flex-shrink-0">
            {renderThemeToggle("shutter-clip-mobile")}
            {mounted && (user ? avatar : signInButton)}
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex items-center justify-center w-10 h-10 text-text-hover"
            >
              <svg width="22" height="16" viewBox="0 0 22 16" fill="none">
                <path d="M0 1H22M0 8H22M0 15H22" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile filter bar: only on homepage */}
        {pathname === "/" && (
          <div className="md:hidden border-t border-border-subtle px-4 py-3 flex items-end gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex flex-col items-start gap-0.5 border-b border-border-interactive pb-1">
                <span className="font-heading text-text-muted tracking-[0.2em] uppercase text-[8px]">
                  Search
                </span>
                <input
                  type="text"
                  placeholder="Callsign"
                  defaultValue={searchParams.get("search") ?? ""}
                  onChange={(e) => emitSearchChange(e.target.value)}
                  className="font-heading bg-transparent border-0 outline-none text-text-primary text-[13px] font-semibold tracking-wide w-full placeholder:text-text-muted"
                />
              </div>
            </div>
            <RegionSelector selectedRegion={selectedRegion} compact />
          </div>
        )}
      </nav>

      {/* Mobile slide-in drawer */}
      <div
        className={`md:hidden fixed inset-0 z-50 transition-opacity duration-300 ${
          mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="absolute inset-0 bg-black/50"
        />
        <div
          className={`absolute top-0 right-0 bottom-0 w-[75%] max-w-[300px] bg-surface-nav border-l border-border-subtle p-6 flex flex-col gap-6 shadow-[-8px_0_24px_rgba(0,0,0,0.4)] transition-transform duration-300 ${
            mobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <button
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
            className="self-end w-8 h-8 flex items-center justify-center text-text-hover"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 2L16 16M16 2L2 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          <div className="flex flex-col gap-5">{navLinks}</div>

          {mounted && user && (
            <div className="pt-5 border-t border-border-subtle flex flex-col gap-3">
              <div className="flex items-center gap-3">
                {avatar}
                <span className="font-heading text-text-hover text-[13px] font-semibold tracking-wide">
                  {displayName}
                </span>
              </div>
              {confirmingSignOut ? (
                <div className="flex gap-3">
                  <button
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="font-heading flex-1 bg-danger text-surface-panel text-[12px] font-bold tracking-wide py-2 rounded-sm disabled:opacity-50"
                  >
                    {signingOut ? "..." : "Confirm"}
                  </button>
                  <button
                    onClick={() => setConfirmingSignOut(false)}
                    className="font-heading flex-1 text-text-muted text-[12px] tracking-wide border border-border-interactive py-2 rounded-sm"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmingSignOut(true)}
                  className="font-heading text-text-muted text-[12px] tracking-wide border border-border-interactive hover:text-danger hover:border-danger/50 px-3 py-2 rounded-sm transition-colors self-start"
                >
                  Sign out
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {showAuth && <AuthCard onClose={() => setShowAuth(false)} verifiedBanner={justVerified} />}
    </>
  );
}
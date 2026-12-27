"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Events", iconMask: "/nav-icons/home.png", iconRatio: 84 / 77 },
  { href: "/tickets", label: "Tickets", iconMask: "/nav-icons/tickets.png", iconRatio: 78 / 74 },
  { href: "/profile", label: "Profile", iconMask: null },
] as const;

const ICON_HEIGHT = 24;

function ProfileIcon() {
  return (
    <svg
      aria-hidden="true"
      width={ICON_HEIGHT}
      height={ICON_HEIGHT}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="7.75" r="3.65" />
      <path d="M4.5 19.75c0-3.9 3.35-6.35 7.5-6.35s7.5 2.45 7.5 6.35" />
    </svg>
  );
}

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-bg-alt pb-[env(safe-area-inset-bottom)]"
      aria-label="Main"
    >
      {TABS.map((tab) => {
        const isActive = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-label={tab.label}
            className={`flex flex-1 items-center justify-center py-2.5 transition-colors ${
              isActive ? "text-accent" : "text-ink-dim"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            <span
              className={`flex items-center justify-center rounded-full px-5 py-2 transition-colors ${
                isActive ? "bg-accent/15" : ""
              }`}
            >
              {tab.iconMask ? (
                <span
                  aria-hidden="true"
                  className="bg-current"
                  style={{
                    width: ICON_HEIGHT * ("iconRatio" in tab ? tab.iconRatio : 1),
                    height: ICON_HEIGHT,
                    maskImage: `url(${tab.iconMask})`,
                    WebkitMaskImage: `url(${tab.iconMask})`,
                    maskSize: "contain",
                    WebkitMaskSize: "contain",
                    maskRepeat: "no-repeat",
                    WebkitMaskRepeat: "no-repeat",
                    maskPosition: "center",
                    WebkitMaskPosition: "center",
                  }}
                />
              ) : (
                <ProfileIcon />
              )}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

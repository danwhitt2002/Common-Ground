"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Events", iconMask: "/nav-icons/home.png", iconRatio: 84 / 77 },
  { href: "/tickets", label: "Tickets", iconMask: "/nav-icons/tickets.png", iconRatio: 78 / 74 },
  { href: "/membership", label: "Membership", iconMask: null },
] as const;

const ICON_HEIGHT = 24;

function MembershipIcon() {
  return (
    <svg
      aria-hidden="true"
      width={ICON_HEIGHT}
      height={ICON_HEIGHT}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <circle cx="8.5" cy="11.75" r="2.1" />
      <path d="M5.5 16.25c0-1.7 1.34-2.85 3-2.85s3 1.15 3 2.85" />
      <path d="M14.5 9.75h4" />
      <path d="M14.5 13.25h4" />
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
                <MembershipIcon />
              )}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

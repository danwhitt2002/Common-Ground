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
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 19.3 C4.3 15.3 6.2 11.8 9.8 11 C9 10.1 8.3 9.5 7.8 8.5 A4.2 4.2 0 0 1 16.2 8.5 C15.7 9.5 15 10.1 14.2 11 C17.8 11.8 19.7 15.3 19.5 19.3 C19.6 21.8 16.5 24 12 24 C7.5 24 4.4 21.8 4.5 19.3 Z" />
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

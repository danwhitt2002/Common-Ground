"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  {
    href: "/",
    label: "Events",
    iconMask: "/nav-icons/home.png",
    iconRatio: 84 / 77,
    mask: "/nav-labels/events.png",
    ratio: 310 / 81,
  },
  {
    href: "/tickets",
    label: "Tickets",
    iconMask: "/nav-icons/tickets.png",
    iconRatio: 78 / 74,
    mask: "/nav-labels/tickets.png",
    ratio: 339 / 88,
  },
  {
    href: "/membership",
    label: "Membership",
    icon: "💙",
    mask: "/nav-labels/membership.png",
    ratio: 512 / 102,
  },
  { href: "/profile", label: "Profile", icon: "👤", mask: "/nav-labels/profile.png", ratio: 293 / 116 },
] as const;

const LABEL_HEIGHT = 15;
const ICON_HEIGHT = 20;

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
            className={`flex flex-1 flex-col items-center gap-1 py-2.5 transition-colors ${
              isActive ? "text-accent" : "text-ink-dim"
            }`}
            aria-current={isActive ? "page" : undefined}
          >
            {"iconMask" in tab ? (
              <span
                aria-hidden="true"
                className="bg-current"
                style={{
                  width: ICON_HEIGHT * tab.iconRatio,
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
              <span className="text-lg leading-none" aria-hidden="true">
                {tab.icon}
              </span>
            )}
            <span
              role="img"
              aria-label={tab.label}
              className="bg-current"
              style={{
                width: LABEL_HEIGHT * tab.ratio,
                height: LABEL_HEIGHT,
                maskImage: `url(${tab.mask})`,
                WebkitMaskImage: `url(${tab.mask})`,
                maskSize: "contain",
                WebkitMaskSize: "contain",
                maskRepeat: "no-repeat",
                WebkitMaskRepeat: "no-repeat",
                maskPosition: "center",
                WebkitMaskPosition: "center",
              }}
            />
          </Link>
        );
      })}
    </nav>
  );
}

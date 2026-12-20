// Brand fonts, self-hosted (same .woff2 files as the current static site's
// assets/fonts/ — copied into src/fonts/ rather than loaded from Google
// Fonts, so the app never depends on an external font CDN to look right).
import localFont from "next/font/local";

// Body copy, labels, buttons.
export const inter = localFont({
  src: [
    { path: "./inter-400.woff2", weight: "400", style: "normal" },
    { path: "./inter-500.woff2", weight: "500", style: "normal" },
    { path: "./inter-600.woff2", weight: "600", style: "normal" },
    { path: "./inter-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

// Headlines, prices, the "display" look throughout the current site.
export const instrumentSerif = localFont({
  src: "./instrument-serif-400.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-instrument-serif",
  display: "swap",
});

// Handwritten accent — perks lists, comparison-style copy.
export const architectsDaughter = localFont({
  src: "./architects-daughter-400.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-architects-daughter",
  display: "swap",
});

// Handwritten script — drinks-menu fallback text, Common Table teasers.
export const caveat = localFont({
  src: [
    { path: "./caveat-500.woff2", weight: "500", style: "normal" },
    { path: "./caveat-600.woff2", weight: "600", style: "normal" },
    { path: "./caveat-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-caveat",
  display: "swap",
});

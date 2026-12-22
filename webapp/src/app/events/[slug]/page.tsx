import EventDetailClient from "./EventDetailClient";

// This page's content is entirely client-fetched (demo-mode localStorage or
// Supabase, per event/user), so it can never produce a meaningful static
// shell — opt it out of Cache Components' instant-navigation validation
// rather than fight a warning that doesn't apply here.
export const instant = false;

export default async function EventDetailPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  return <EventDetailClient slug={slug} />;
}

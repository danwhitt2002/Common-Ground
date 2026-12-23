import MemberProfileClient from "./MemberProfileClient";

// Entirely client-fetched (demo-mode localStorage or Supabase, per viewer),
// so it can never produce a meaningful static shell — same reasoning as
// the event detail page.
export const instant = false;

export default async function MemberProfilePage({ params }: PageProps<"/members/[id]">) {
  const { id } = await params;
  return <MemberProfileClient userId={id} />;
}

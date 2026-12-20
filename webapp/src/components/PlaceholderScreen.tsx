import BrandMark from "@/components/BrandMark";

export default function PlaceholderScreen({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="flex min-h-[calc(100dvh-5rem)] flex-col justify-center px-6 py-12">
      <BrandMark />
      <h1 className="font-display mt-4 text-4xl">{title}</h1>
      <p className="text-ink-dim mt-4 max-w-sm text-base leading-relaxed">{body}</p>
    </div>
  );
}

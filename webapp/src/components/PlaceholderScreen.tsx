export default function PlaceholderScreen({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <div className="flex min-h-[calc(100dvh-9rem)] flex-col justify-center px-6 py-12">
      <h1 className="font-display text-4xl">{title}</h1>
      <p className="text-ink-dim mt-4 max-w-sm text-base leading-relaxed">{body}</p>
    </div>
  );
}

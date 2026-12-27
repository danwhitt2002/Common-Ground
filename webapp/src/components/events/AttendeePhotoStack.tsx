"use client";

import { useLanguage } from "@/lib/i18n";

export default function AttendeePhotoStack({
  count,
  photos,
  onClick,
}: {
  count: number;
  photos: (string | null)[];
  onClick: () => void;
}) {
  const { t } = useLanguage();
  if (count === 0) return null;
  const shown = photos.slice(0, 3);

  return (
    <button type="button" onClick={onClick} className="mt-3 flex items-center gap-2">
      <div className="flex -space-x-3">
        {shown.map((url, i) => (
          <div
            key={i}
            className="border-bg bg-line flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2"
          >
            {url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={url} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="text-xs">🙂</span>
            )}
          </div>
        ))}
        {count > shown.length && (
          <div className="border-bg bg-accent text-bg flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-semibold">
            +{count - shown.length}
          </div>
        )}
      </div>
      <span className="text-ink-dim text-sm">{t("eventDetail.going", { count })}</span>
    </button>
  );
}

import Image from "next/image";

export default function BrandMark({
  className = "h-6 w-auto self-start",
}: {
  className?: string;
}) {
  return (
    <Image
      src="/brand/logo-common-ground.png"
      alt="Common Ground"
      width={310}
      height={148}
      className={className}
      priority
    />
  );
}

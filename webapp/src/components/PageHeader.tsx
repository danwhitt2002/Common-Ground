import BrandMark from "@/components/BrandMark";
import HeaderAvatar from "@/components/HeaderAvatar";

export default function PageHeader() {
  return (
    <div className="grid grid-cols-[2.25rem_1fr_2.25rem] items-center px-6 pt-6 pb-2">
      <HeaderAvatar />
      <div className="flex justify-center">
        <BrandMark className="h-6 w-auto" />
      </div>
    </div>
  );
}

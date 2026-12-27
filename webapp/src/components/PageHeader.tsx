import BrandMark from "@/components/BrandMark";
import HeaderAvatar from "@/components/HeaderAvatar";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function PageHeader() {
  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2 px-6 pt-6 pb-2">
      <HeaderAvatar />
      <div className="flex justify-center">
        <BrandMark className="h-6 w-auto" />
      </div>
      <LanguageSwitcher />
    </div>
  );
}

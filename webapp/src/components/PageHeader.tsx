import BrandMark from "@/components/BrandMark";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export default function PageHeader() {
  return (
    <div className="flex items-center justify-between gap-2 px-6 pt-6 pb-2">
      <BrandMark className="h-6 w-auto" />
      <LanguageSwitcher />
    </div>
  );
}

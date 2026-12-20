import type { ReactNode } from "react";
import BottomNav from "@/components/BottomNav";
import EmailSignupPopup from "@/components/EmailSignupPopup";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="flex-1 pb-20">{children}</main>
      <BottomNav />
      <EmailSignupPopup />
    </>
  );
}

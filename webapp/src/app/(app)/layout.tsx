import type { ReactNode } from "react";
import PageHeader from "@/components/PageHeader";
import BottomNav from "@/components/BottomNav";
import EmailSignupPopup from "@/components/EmailSignupPopup";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <main className="flex-1 pb-20">
        <PageHeader />
        {children}
      </main>
      <BottomNav />
      <EmailSignupPopup />
    </>
  );
}

import type { Metadata } from "next";
import AccountView from "@/components/UI/AccountView";

export const metadata: Metadata = { title: "Account", robots: { index: false, follow: false } };

export default function AccountPage() {
  return (
    <main className="wrap pt-8 sm:pt-12">
      <h1 className="display mb-6 px-2 text-[clamp(2.25rem,5vw,3.75rem)]">Account</h1>
      <AccountView />
    </main>
  );
}

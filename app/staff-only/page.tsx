import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admins only",
  robots: { index: false, follow: false },
};

export default function StaffOnlyPage() {
  return (
    <main className="wrap py-20">
      <div className="mx-auto max-w-xl rounded-[40px] bg-soft px-6 py-14 text-center">
        <h1 className="display text-[clamp(1.9rem,4vw,2.6rem)]">The back office is for admins</h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">
          You are signed in with a customer account. Ask a Studio admin for access, or carry on
          shopping.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link
            href="/shop"
            className="press inline-flex h-12 items-center justify-center rounded-full bg-ink px-7 text-[15px] font-medium text-white"
          >
            Go to the shop
          </Link>
          <Link
            href="/account"
            className="press inline-flex h-12 items-center justify-center rounded-full bg-white px-7 text-[15px] font-medium"
          >
            Your account
          </Link>
        </div>
      </div>
    </main>
  );
}

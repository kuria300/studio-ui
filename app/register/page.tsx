import { Suspense } from "react";
import type { Metadata } from "next";
import AuthShell from "@/components/UI/AuthShell";
import RegisterForm from "@/components/UI/RegisterForm";
import { safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Save your bag and wishlist, and pick up where you left off on any device."
    >
      <Suspense fallback={<RegisterForm />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const { next } = await searchParams;
  return <RegisterForm next={safeNextPath(next)} />;
}

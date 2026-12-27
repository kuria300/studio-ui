import { Suspense } from "react";
import type { Metadata } from "next";
import AuthShell from "@/components/UI/AuthShell";
import LoginForm from "@/components/UI/LoginForm";
import { safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to keep your bag and wishlist on every device."
    >
      <Suspense fallback={<LoginForm />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function Content({ searchParams }: { searchParams: SearchParams }) {
  const { next } = await searchParams;
  return <LoginForm next={safeNextPath(next)} />;
}

import type { ReactNode } from "react";
import Logo from "@/components/layout/Logo";

export default function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center p-2 sm:p-4">
      <div className="flex w-full max-w-[1100px] flex-col items-center rounded-[40px] bg-soft px-3 py-10 sm:py-14">
        <Logo />
        <div className="mt-8 w-full max-w-[420px] rounded-[32px] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,.04)] sm:p-8">
          <h1 className="display text-[30px]">{title}</h1>
          <p className="mt-1.5 text-[14.5px] text-muted">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>
      </div>
    </main>
  );
}

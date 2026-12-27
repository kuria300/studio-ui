import type { Metadata } from "next";
import Link from "next/link";
import CookieSettingsButton from "@/components/UI/CookieSettingsButton";
import LegalPage from "@/components/layout/LegalPage";
import { CONSENT_COOKIE } from "@/lib/consent";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "Every cookie and piece of browser storage Studio uses, why, and for how long.",
  alternates: { canonical: "/cookies" },
  openGraph: { url: "/cookies" },
};

const ROWS: { name: string; kind: string; purpose: string; duration: string }[] = [
  {
    name: "access_token",
    kind: "Cookie (HttpOnly)",
    purpose: "Proves you are signed in on each request. Your browser's scripts cannot read it.",
    duration: "15 minutes",
  },
  {
    name: "refresh_token",
    kind: "Cookie (HttpOnly)",
    purpose:
      "Renews your sign-in quietly. Only sent to the sign-in endpoints; replaced every time it is used.",
    duration: "7 days",
  },
  {
    name: CONSENT_COOKIE,
    kind: "Cookie",
    purpose: "Remembers the cookie choices you made in the banner, and when.",
    duration: "180 days",
  },
  {
    name: "studio.cart",
    kind: "Local storage",
    purpose: "Your bag while you shop as a guest. Moved into your account when you sign in.",
    duration: "Until you clear it",
  },
  {
    name: "studio.wishlist",
    kind: "Local storage",
    purpose:
      "Your saved pieces while you shop as a guest. Moved into your account when you sign in.",
    duration: "Until you clear it",
  },
  {
    name: "studio.recentSearches",
    kind: "Local storage",
    purpose: "Your recent searches, shown on the search page. Never sent to our servers.",
    duration: "Until you clear it",
  },
];

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      updated="27 December 2026"
      intro={
        <p>
          Studio only uses cookies and browser storage that the shop needs to work. We do not use
          analytics, advertising or social-media cookies. If that ever changes, they will stay off
          until you switch them on.
        </p>
      }
    >
      <section>
        <h2>What we store on your device</h2>
        <p className="mb-4">
          All of these are <strong>strictly necessary</strong>: without them you could not sign in
          or keep a bag. The law does not require consent for strictly necessary storage, but we
          list it so you know exactly what is there.
        </p>
        <div className="overflow-x-auto rounded-[20px] bg-white">
          <table className="w-full min-w-[560px] text-left text-[14px]">
            <thead className="text-ink">
              <tr className="border-b border-line">
                <th scope="col" className="p-4 font-semibold">
                  Name
                </th>
                <th scope="col" className="p-4 font-semibold">
                  Type
                </th>
                <th scope="col" className="p-4 font-semibold">
                  Purpose
                </th>
                <th scope="col" className="p-4 font-semibold">
                  Kept for
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.name} className="border-b border-line last:border-0 align-top">
                  <td className="p-4 font-mono text-[13px] text-ink">{row.name}</td>
                  <td className="p-4">{row.kind}</td>
                  <td className="p-4">{row.purpose}</td>
                  <td className="p-4 whitespace-nowrap">{row.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>Optional cookies</h2>
        <p>
          The banner offers two optional groups, <strong>analytics</strong> and{" "}
          <strong>marketing</strong>. Neither is in use today, and both are off unless you turn them
          on. Rejecting them never limits what you can do in the shop.
        </p>
      </section>

      <section>
        <h2>Changing your choice</h2>
        <p>
          You can change or withdraw your choice at any time:{" "}
          <CookieSettingsButton className="font-medium text-ink underline underline-offset-4" />. To
          remove everything, clear this site&rsquo;s data in your browser settings; you will be
          signed out and a guest bag will be emptied.
        </p>
      </section>

      <section>
        <h2>Paying with a card</h2>
        <p>
          When you pay by card you are sent to Paystack&rsquo;s payment page, on Paystack&rsquo;s
          own website. That page sets its own cookies under Paystack&rsquo;s cookie and privacy
          policies, not ours. Nothing on this site sets payment cookies.
        </p>
      </section>

      <section>
        <h2>More about your data</h2>
        <p>
          The <Link href="/privacy">Privacy Policy</Link> explains what personal data we hold, why,
          and your rights.
        </p>
      </section>
    </LegalPage>
  );
}

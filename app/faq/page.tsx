import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/UI/JsonLd";
import LegalPage from "@/components/layout/LegalPage";
import { ALL_FAQ_ENTRIES, FAQ } from "@/lib/faq";
import { breadcrumbs, faqPage } from "@/lib/structuredData";

export const metadata: Metadata = {
  title: "Help & FAQ",
  description:
    "Delivery costs and times, returns, sizing, stock and accounts at Studio, answered in one place.",
  alternates: { canonical: "/faq" },
  openGraph: { url: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={[
          faqPage(ALL_FAQ_ENTRIES),
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Help & FAQ", path: "/faq" },
          ]),
        ]}
      />
      <LegalPage
        title="Help & FAQ"
        intro={<p>Short answers about delivery, returns, sizing and your account.</p>}
      >
        {FAQ.map((section) => (
          <section key={section.title} aria-labelledby={slug(section.title)}>
            <h2 id={slug(section.title)}>{section.title}</h2>
            <dl className="space-y-5">
              {section.entries.map((entry) => (
                <div key={entry.question}>
                  <dt className="font-semibold text-ink">{entry.question}</dt>
                  <dd className="mt-1">{entry.answer}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <p>
          Still stuck? Read the <Link href="/privacy">Privacy Policy</Link> and{" "}
          <Link href="/cookies">Cookie Policy</Link>, or browse the <Link href="/shop">shop</Link>.
        </p>
      </LegalPage>
    </>
  );
}

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

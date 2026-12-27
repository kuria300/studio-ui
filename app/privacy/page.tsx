import type { Metadata } from "next";
import Link from "next/link";
import CookieSettingsButton from "@/components/UI/CookieSettingsButton";
import LegalPage, { Detail, ToBeCompleted } from "@/components/layout/LegalPage";
import { BUSINESS, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What personal data Studio collects, why, how long we keep it, and your rights under Kenya's Data Protection Act 2019 and the GDPR.",
  alternates: { canonical: "/privacy" },
  openGraph: { url: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="27 December 2026"
      intro={
        <p>
          This policy explains what personal data {SITE_NAME} collects when you use this shop, why
          we collect it, how long we keep it and the rights you have. It is written to meet
          Kenya&rsquo;s <strong>Data Protection Act, 2019</strong> and, for visitors in the European
          Union or UK, the <strong>General Data Protection Regulation (GDPR)</strong>.
        </p>
      }
    >
      <ToBeCompleted />

      <section>
        <h2>Who is responsible for your data</h2>
        <p>
          The data controller is <Detail value={BUSINESS.legalName} />, trading as {SITE_NAME}, of{" "}
          <Detail value={BUSINESS.postalAddress} />. ODPC registration number:{" "}
          <Detail value={BUSINESS.odpcRegistration} />.
        </p>
        <p className="mt-2">
          Contact us about anything in this policy at <Detail value={BUSINESS.contactEmail} />. Data
          protection officer: <Detail value={BUSINESS.dataProtectionOfficer} />.
        </p>
      </section>

      <section>
        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Account details</strong> when you register: your full name and email address.
            Your password is never stored; we keep only a one-way hash of it (bcrypt).
          </li>
          <li>
            <strong>Sign-in sessions</strong>: a short-lived access token (15 minutes) and a refresh
            token (7 days), held in secure cookies. On our side the refresh token is stored only as
            a hash, together with when it was issued and when it expires.
          </li>
          <li>
            <strong>Your bag and wishlist</strong>: the products, colours, sizes and quantities you
            add while signed in.
          </li>
          <li>
            <strong>Orders</strong> when you check out: your name, email, phone number, delivery
            address and any delivery notes, the items and amounts, how you paid (M-Pesa or card),
            the Paystack transaction reference, and when the order was paid, shipped and delivered.
          </li>
          <li>
            <strong>Technical data</strong>: your IP address and the email you try to sign in with
            are used briefly, in memory, to limit repeated sign-in attempts. When a request fails
            with an error, our servers log the requested URL (not your IP address) so we can fix it.
          </li>
          <li>
            <strong>On your device only</strong>: as a guest, your bag, wishlist and recent searches
            stay in your browser&rsquo;s storage. See the <Link href="/cookies">Cookie Policy</Link>
            .
          </li>
        </ul>
        <p className="mt-3">
          We never see or store your card number, card security code or M-Pesa PIN: card details are
          typed on Paystack&rsquo;s own payment page, and M-Pesa payments are approved on your
          phone. We do not use analytics or advertising trackers, and we do not knowingly collect
          sensitive personal data.
        </p>
      </section>

      <section>
        <h2>Why we use it, and our legal basis</h2>
        <ul>
          <li>
            <strong>To provide your account, bag and wishlist</strong>: necessary to perform our
            agreement with you (contract).
          </li>
          <li>
            <strong>To take payment, deliver your order and keep you informed</strong> (receipt,
            shipping notice and a welcome email when you register): necessary to perform our
            agreement with you (contract). We do not send marketing emails.
          </li>
          <li>
            <strong>To keep sales records</strong> that tax and accounting law require: legal
            obligation.
          </li>
          <li>
            <strong>To keep the shop and your account secure</strong> (rate limiting, detecting a
            stolen session, fixing errors): our legitimate interest in running a safe service.
          </li>
          <li>
            <strong>Optional cookies</strong>, if we ever use them: only with your consent, which
            you can withdraw at any time.
          </li>
        </ul>
        <p className="mt-3">
          We do not sell your personal data, and we do not use it for automated decisions that have
          legal or similarly significant effects on you.
        </p>
      </section>

      <section>
        <h2>Who we share it with</h2>
        <p>
          Only with service providers that run parts of the shop for us (data processors), under
          contracts that require them to protect it and use it only on our instructions:
        </p>
        <ul>
          <li>
            <strong>Paystack</strong> processes payments. It receives your email address, the order
            amount and reference, and for M-Pesa your phone number. Card details go to Paystack
            directly. Paystack is also bound by its own legal duties as a payment provider.
          </li>
          <li>
            <strong>Resend</strong> delivers our emails. It receives your email address and the
            content of each email (for a receipt: your order and delivery address).
          </li>
          <li>
            <strong>Delivery</strong>: whoever delivers your order receives your name, phone number
            and delivery address. Delivery partner:{" "}
            <mark className="rounded bg-sale/10 px-1 text-sale">to be confirmed</mark>.
          </li>
          <li>
            <strong>Hosting</strong>:{" "}
            <mark className="rounded bg-sale/10 px-1 text-sale">to be confirmed</mark>.
          </li>
        </ul>
        <p className="mt-3">We may also disclose data where the law requires it.</p>
      </section>

      <section>
        <h2>Transfers outside Kenya</h2>
        <p>
          Our hosting, payment and email providers may store data outside Kenya. We only transfer it
          with the safeguards the Data Protection Act requires, such as a country with adequate
          protection or contractual protections. Where each provider stores data:{" "}
          <mark className="rounded bg-sale/10 px-1 text-sale">to be confirmed</mark>.
        </p>
      </section>

      <section>
        <h2>How long we keep it</h2>
        <ul>
          <li>Account details, bag and wishlist: for as long as you keep your account.</li>
          <li>
            Orders: for as long as tax and accounting law requires us to keep sales records (
            <mark className="rounded bg-sale/10 px-1 text-sale">period to be confirmed</mark>).
            Unpaid checkout attempts are kept with them, so we can answer questions about a payment.
          </li>
          <li>Sign-in sessions: they expire after 7 days, or when you sign out.</li>
          <li>Sign-in attempt counters: about 15 minutes, in memory only.</li>
          <li>Guest storage: in your browser until you clear it.</li>
        </ul>
        <p className="mt-3">
          When you ask us to delete your account, your bag, wishlist and sessions are deleted with
          it. Order records are kept for the period the law requires, then deleted.
        </p>
      </section>

      <section>
        <h2>Your rights</h2>
        <p>You have the right to:</p>
        <ul>
          <li>be informed about how your data is used (this page);</li>
          <li>access the personal data we hold about you;</li>
          <li>have inaccurate data corrected;</li>
          <li>have your data deleted;</li>
          <li>object to, or ask us to restrict, how we use it;</li>
          <li>receive your data in a portable, machine-readable format;</li>
          <li>withdraw consent you have given, at any time.</li>
        </ul>
        <p className="mt-3">
          To use any of these rights, email <Detail value={BUSINESS.contactEmail} />. We may ask you
          to confirm your identity first, and we will respond within the time the law allows. You
          can update your consent choices here:{" "}
          <CookieSettingsButton className="font-medium text-ink underline underline-offset-4" />.
        </p>
        <p className="mt-3">
          If you are unhappy with how we handle your data, you can complain to Kenya&rsquo;s{" "}
          <strong>Office of the Data Protection Commissioner (ODPC)</strong>, or, in the EU or UK,
          to your local data protection authority.
        </p>
      </section>

      <section>
        <h2>How we protect it</h2>
        <p>
          Passwords are hashed, sign-in cookies cannot be read by scripts on the page and are sent
          only over HTTPS in production, sessions are rotated every time they are renewed, and
          repeated sign-in attempts are limited. No system is perfectly secure; if a breach affects
          your data, we will notify you and the ODPC as the law requires.
        </p>
      </section>

      <section>
        <h2>Children</h2>
        <p>
          {SITE_NAME} is meant for adults. We do not knowingly collect personal data from children
          (under 18). If you believe a child has created an account, contact us and we will delete
          it.
        </p>
      </section>

      <section>
        <h2>Changes to this policy</h2>
        <p>
          When we change what we collect, for example if we ever add analytics, we will update this
          page and its date. If a change needs your consent, we will ask for it again.
        </p>
      </section>
    </LegalPage>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap py-24 text-center">
      <h1 className="display text-[clamp(2.25rem,6vw,4rem)]">This page isn&rsquo;t on the rail</h1>
      <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">
        The link may be old, or the piece is no longer listed. Everything we stock is in the shop.
      </p>
      <Link
        href="/shop"
        className="press mt-8 inline-flex h-12 items-center rounded-full bg-ink px-7 text-[15px] font-medium text-white"
      >
        Go to the shop
      </Link>
    </main>
  );
}

import { connection } from "next/server";
import { getAllProducts, getCategories } from "@/lib/catalog";
import { ksh } from "@/lib/money";
import { ALL_FAQ_ENTRIES } from "@/lib/faq";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export async function GET() {
  await connection();
  const [categories, products] = await Promise.all([getCategories(), getAllProducts()]);
  const prices = products.map((p) => p.price);
  const range =
    prices.length > 0 ? `Prices run from ${ksh(Math.min(...prices))} to ${ksh(Math.max(...prices))}.` : "";

  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_TAGLINE}. ${SITE_DESCRIPTION}`,
    "",
    `${products.length} products across ${categories.length} categories, all priced in Kenyan shillings (KSh). ${range}`.trim(),
    "",
    "## Shop",
    "",
    `- [All products](${absoluteUrl("/shop")}): every piece with live stock`,
    ...categories
      .filter((c) => c.productCount > 0)
      .map((c) => `- [${c.name}](${absoluteUrl(`/shop?category=${c.slug}`)}): ${c.productCount} products`),
    "",
    "## Products",
    "",
    ...products.map((p) => `- [${p.name}](${absoluteUrl(`/products/${p.slug}`)}): ${p.description}, ${ksh(p.price)}`),
    "",
    "## Help",
    "",
    `- [Help & FAQ](${absoluteUrl("/faq")})`,
    `- [Privacy Policy](${absoluteUrl("/privacy")})`,
    `- [Cookie Policy](${absoluteUrl("/cookies")})`,
    "",
    "## Common questions",
    "",
    ...ALL_FAQ_ENTRIES.map((e) => `- ${e.question} ${e.answer}`),
    "",
  ];

  return new Response(lines.join("\n").replace(/\u00a0/g, " "), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}

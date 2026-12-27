import {
  absoluteUrl,
  BUSINESS,
  CURRENCY,
  POLICIES,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";
import type { ProductDetail, ProductListItem } from "@/lib/types";

type Thing = Record<string, unknown>;

const imageUrl = (url: string) => (url.startsWith("/") ? absoluteUrl(url) : url);

export function organization(): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    ...(BUSINESS.legalName ? { legalName: BUSINESS.legalName } : {}),
    ...(BUSINESS.contactEmail ? { email: BUSINESS.contactEmail } : {}),
    url: SITE_URL,
    logo: absoluteUrl("/icon.svg"),
    description: SITE_DESCRIPTION,
    currenciesAccepted: CURRENCY,
    areaServed: { "@type": "Country", name: "Kenya" },
  };
}

export function website(): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbs(trail: { name: string; path: string }[]): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: step.name,
      item: absoluteUrl(step.path),
    })),
  };
}

const returnPolicy = (): Thing => ({
  "@type": "MerchantReturnPolicy",
  applicableCountry: "KE",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: POLICIES.returnDays,
  returnFees: "https://schema.org/FreeReturn",
});

export function product(p: ProductDetail): Thing {
  const inStock = p.variants.some((v) => v.stock > 0);
  const url = absoluteUrl(`/products/${p.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.name,
    description: p.description,
    url,
    sku: p.variants[0]?.sku,
    category: p.category.name,
    brand: { "@type": "Brand", name: SITE_NAME },
    image:
      p.images.length > 0
        ? p.images.map((i) => imageUrl(i.url))
        : [absoluteUrl(`/products/${p.slug}/opengraph-image`)],
    ...(p.details?.fabric ? { material: p.details.fabric } : {}),
    ...(p.colors.length > 0 ? { color: p.colors.map((c) => c.name).join(", ") } : {}),
    ...(p.sizes.length > 0 ? { size: p.sizes } : {}),
    offers: {
      "@type": "Offer",
      url,
      price: p.price,
      priceCurrency: CURRENCY,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
      hasMerchantReturnPolicy: returnPolicy(),
    },
  };
}

export function itemList(name: string, products: ProductListItem[]): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: products.length,
    itemListElement: products.map((p, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/products/${p.slug}`),
      name: p.name,
    })),
  };
}

export function faqPage(entries: { question: string; answer: string }[]): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((e) => ({
      "@type": "Question",
      name: e.question,
      acceptedAnswer: { "@type": "Answer", text: e.answer },
    })),
  };
}

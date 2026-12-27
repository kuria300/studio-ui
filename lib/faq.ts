import { POLICIES } from "@/lib/site";

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface FaqSection {
  title: string;
  entries: FaqEntry[];
}

export const FAQ: FaqSection[] = [
  {
    title: "Delivery and returns",
    entries: [
      {
        question: "How much does delivery cost?",
        answer: `${POLICIES.freeDeliveryRule} ${POLICIES.nextDayDelivery}`,
      },
      {
        question: "How long does delivery take?",
        answer: `${POLICIES.standardDeliveryTime} Next-day delivery is also available at checkout.`,
      },
      {
        question: "What is the returns policy?",
        answer: POLICIES.returns,
      },
    ],
  },
  {
    title: "Sizing and products",
    entries: [
      {
        question: "How do I find my size?",
        answer:
          "Every product page has a size guide with chest, length and sleeve measurements for each size, and a fit finder that suggests a size from your height and build.",
      },
      {
        question: "Is the stock shown on the site real?",
        answer:
          "Yes. Every piece is listed with its live stock, and the bag will not let you add more than is available.",
      },
      {
        question: "What currency are prices in?",
        answer: "All prices are in Kenyan shillings (KSh).",
      },
    ],
  },
  {
    title: "Orders and accounts",
    entries: [
      {
        question: "Can I pay online?",
        answer:
          "Yes. Pay with M-Pesa (you approve a prompt on your phone) or with a debit or credit card. Payments are processed by Paystack: card details are entered on Paystack's secure page and never reach our servers.",
      },
      {
        question: "Do I need an account to shop?",
        answer:
          "You can browse and build a bag and a wishlist as a guest; they are kept on your device. To check out, sign in or create an account: your bag comes with you, and your orders and receipts are kept in your account.",
      },
      {
        question: "How do you use my personal data?",
        answer:
          "To run your account, bag and wishlist, to deliver and support your orders, and to keep the shop secure. We do not sell personal data. The Privacy Policy explains what we collect and your rights under Kenya's Data Protection Act.",
      },
    ],
  },
];

export const ALL_FAQ_ENTRIES = FAQ.flatMap((section) => section.entries);

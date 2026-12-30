import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import { getSiteContactInfo } from "@/lib/site-contact";
import { HelpCircle, Phone, Mail } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQs — DataPlaza",
  description:
    "Simple answers to common questions about buying data, paying with MoMo, delivery speed, refunds, and shops on DataPlaza.",
};

const BASE_FAQ_ITEMS = [
  {
    q: "What can I do on DataPlaza?",
    a: "You can buy data bundles for MTN, Telecel, AirtelTigo iShare, and AT Big Time, send data to many numbers at once, open your own online shop, sign up for MTN AFA, invite friends to earn, or connect with our API.",
  },
  {
    q: "How fast does data arrive?",
    a: "Most data orders arrive within a few minutes after payment. If a mobile network is busy or under maintenance, it may take a little longer. You can check your order status anytime.",
  },
  {
    q: "How do I pay?",
    a: "Payments and wallet top-ups go through Paystack. You can pay with MTN MoMo, Telecel Cash, AirtelTigo Money, or a bank card in Ghana Cedis (GHS).",
  },
  {
    q: "What if I type the wrong phone number?",
    a: "DataPlaza checks the phone number prefix before you pay and warns you if it looks like another network. Please double-check the number—once data is sent to a valid SIM, the network cannot reverse it.",
  },
  {
    q: "How do refunds work?",
    a: "If an order fails before delivery or is cancelled before it starts, you get a full refund to your wallet (or back to your payment method for shop orders). Data that has already been delivered cannot be refunded.",
  },
  {
    q: "How do I check my order status?",
    a: "If you bought from a shop, use the Track Order page with your order reference. If you have an account, open Orders in your dashboard to see live updates or report a delay.",
  },
  {
    q: "Can I open my own data shop?",
    a: "Yes. Any DataPlaza user can open a personal shop, set their own prices, accept MoMo payments through Paystack, and withdraw earnings to their MoMo wallet.",
  },
  {
    q: "How does Invite & Earn work?",
    a: "Share your invite link with friends or other sellers. When they buy data, you earn a commission in your invite wallet, which you can withdraw to MoMo or move to your main wallet.",
  },
  {
    q: "Do you have an API for developers?",
    a: "Yes. DataPlaza offers a simple REST API with webhooks so apps and bots can check balances, verify numbers, and place data orders automatically.",
  },
];

export default async function FaqPage() {
  const contact = await getSiteContactInfo();
  const faqItems = [
    ...BASE_FAQ_ITEMS,
    {
      q: "How do I reach support?",
      a: contact.phone
        ? `Call or WhatsApp us on ${contact.phone}, email ${contact.email}, or use the help chat in your account.`
        : `Email ${contact.email} or use Support Chat in your account.`,
    },
  ];

  return (
    <LegalPageShell
      currentSlug="faq"
      title="Frequently Asked Questions"
      badge="Help Center"
      lastUpdated="Updated: December 2026"
      description="Simple answers to common questions about buying data, MoMo payments, delivery, refunds, and shops on DataPlaza."
      supportEmail={contact.email}
      supportPhone={contact.phone}
      whatsappDigits={contact.whatsappDigits}
    >
      <div className="space-y-3">
        {faqItems.map((item, idx) => (
          <details
            key={item.q}
            open={idx === 0}
            className="group rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#FFFFFF] dark:bg-[#0E1320] p-4 transition-colors open:border-[#1D4ED8]/40 dark:open:border-[#3B82F6]/40"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              <span className="flex items-center gap-2.5">
                <HelpCircle className="h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#3B82F6]" />
                <span>{item.q}</span>
              </span>
              <span className="text-lg leading-none text-[#4F5D78] dark:text-[#8F9EBC] transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 pl-6 text-xs sm:text-sm leading-relaxed text-[#4F5D78] dark:text-[#8F9EBC]">
              {item.a}
            </p>
          </details>
        ))}
      </div>

      <section className="rounded-xl border border-[#D8DFEE] dark:border-[#242E47] bg-[#F4F6FB] dark:bg-[#161D31] p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#0B1220] dark:text-[#F1F5FF]">
          Still have questions?
        </h2>
        <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
          Reach out to our team anytime or read our{" "}
          <Link
            href="/refund-policy"
            className="font-semibold text-[#1D4ED8] dark:text-[#3B82F6] hover:underline"
          >
            Refund Policy
          </Link>{" "}
          and{" "}
          <Link
            href="/terms"
            className="font-semibold text-[#1D4ED8] dark:text-[#3B82F6] hover:underline"
          >
            Terms of Service
          </Link>
          .
        </p>
        <div className="flex flex-wrap gap-4 text-xs font-medium text-[#0B1220] dark:text-[#F1F5FF]">
          {contact.phone ? (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" /> {contact.phone}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" /> Support Chat
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#3B82F6]" /> {contact.email}
          </span>
        </div>
      </section>
    </LegalPageShell>
  );
}

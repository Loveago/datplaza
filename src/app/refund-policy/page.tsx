import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import { getSiteContactInfo } from "@/lib/site-contact";
import {
  RotateCcw,
  Clock,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Wallet,
  CreditCard,
  Mail,
  Phone,
  AlertCircle,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Refund Policy — DataPlaza",
  description:
    "Simple rules for refunds, failed orders, and MoMo reversals on DataPlaza.",
};

export default async function RefundPolicyPage() {
  const contact = await getSiteContactInfo();

  return (
    <LegalPageShell
      currentSlug="refund-policy"
      title="Refund Policy"
      badge="Fair Refunds"
      lastUpdated="Last Updated: 1st October, 2026"
      description="Because mobile data is delivered right away, this page explains when an order can be cancelled or refunded on DataPlaza."
      supportEmail={contact.email}
      supportPhone={contact.phone}
      whatsappDigits={contact.whatsappDigits}
    >
      <div className="space-y-10 text-[#4F5D78] dark:text-[#8F9EBC]">
        {/* Preamble */}
        <section className="space-y-3">
          <p className="text-base leading-relaxed">
            At <strong className="text-[#0B1220] dark:text-[#F1F5FF]">DataPlaza</strong>, we work hard to deliver every data bundle quickly. Because data bundles are digital and used right away once sent, here is how cancellations and refunds work.
          </p>
        </section>

        {/* Section 1 */}
        <section id="failed-deliveries" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              1. Failed or Delayed Orders
            </h2>
          </div>
          <div className="pl-12 space-y-4 text-sm sm:text-base leading-relaxed">
            <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1.5">
              <h3 className="font-bold text-[#0B1220] dark:text-[#F1F5FF] flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-[#FF4F17]" />
                Tell Us Within 24 Hours
              </h3>
              <p className="text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                If you paid for data and it has not arrived, please contact support within <strong className="text-[#0B1220] dark:text-[#F1F5FF]">24 hours</strong> so we can check it right away.
              </p>
            </div>

            <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1.5">
              <h3 className="font-bold text-[#0B1220] dark:text-[#F1F5FF] flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                Checking With the Network
              </h3>
              <p className="text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                Our team will check the order with <strong className="text-[#0B1220] dark:text-[#F1F5FF]">MTN</strong>, <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Telecel</strong>, or <strong className="text-[#0B1220] dark:text-[#F1F5FF]">AT</strong> and resend the data within <strong className="text-[#0B1220] dark:text-[#F1F5FF]">12 to 24 hours</strong>.
              </p>
            </div>

            <div className="rounded-xl border border-[#1D4ED8]/30 bg-[#1D4ED8]/5 p-4 dark:border-[#3B82F6]/20 dark:bg-[#3B82F6]/10 space-y-1.5">
              <h3 className="font-bold text-[#1D4ED8] dark:text-[#3B82F6] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                Full Refund Guarantee
              </h3>
              <p className="text-[#0B1220] dark:text-[#F1F5FF] text-sm">
                If the network confirms the order failed or it cannot be delivered within 24 hours, you get a <strong className="text-[#1D4ED8] dark:text-[#3B82F6]">full refund</strong>.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section id="unverified-numbers" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              2. Unverified Numbers
            </h2>
          </div>
          <div className="pl-12 space-y-3 text-sm sm:text-base leading-relaxed">
            <p>
              Orders to invalid or unverified numbers are blocked before they run.
            </p>
            <div className="rounded-xl border border-[#1D4ED8]/20 bg-[#1D4ED8]/5 p-4 text-sm leading-relaxed dark:border-[#3B82F6]/20 dark:bg-[#3B82F6]/10">
              <span className="font-semibold text-[#1D4ED8] dark:text-[#3B82F6]">Automatic Protection:</span> If money is ever taken for an unverified number due to a connection hiccup, DataPlaza flags it and gives you a <strong className="text-[#0B1220] dark:text-[#F1F5FF]">full refund right away</strong>.
            </div>
          </div>
        </section>

        {/* Section 3 */}
        <section id="non-refundable" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              3. When Refunds Do Not Apply
            </h2>
          </div>
          <div className="pl-12 space-y-3 text-sm sm:text-base leading-relaxed">
            <p>We cannot refund an order if:</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
                  <XCircle className="h-4 w-4 shrink-0" />
                  Already Delivered
                </div>
                <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                  The data bundle was already sent and confirmed by the mobile network.
                </p>
              </div>

              <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
                  <XCircle className="h-4 w-4 shrink-0" />
                  Wrong Number Typed
                </div>
                <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                  You typed someone else&apos;s valid number by mistake and the network delivered the data there.
                </p>
              </div>

              <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
                  <XCircle className="h-4 w-4 shrink-0" />
                  Inactive SIM
                </div>
                <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                  The phone number is barred, suspended, or inactive on the mobile network.
                </p>
              </div>

              <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1">
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
                  <XCircle className="h-4 w-4 shrink-0" />
                  Change of Mind
                </div>
                <p className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
                  You change your mind after payment is complete and the bundle is already queued or sent.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4 */}
        <section id="timelines" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <Wallet className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              4. How Refunds Are Paid
            </h2>
          </div>
          <div className="pl-12 space-y-4 text-sm sm:text-base leading-relaxed">
            <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1.5">
              <h3 className="font-bold text-[#0B1220] dark:text-[#F1F5FF] flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                DataPlaza Wallet
              </h3>
              <p className="text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                For account holders, refunds go straight back into your DataPlaza wallet <strong className="text-[#0B1220] dark:text-[#F1F5FF]">right away</strong> so you can order again immediately.
              </p>
            </div>

            <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1.5">
              <h3 className="font-bold text-[#0B1220] dark:text-[#F1F5FF] flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                MoMo or Card (Paystack)
              </h3>
              <p className="text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                If you paid on a shop and want the money back on your MoMo or card, we send it through <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Paystack</strong>. It usually arrives within <strong className="text-[#0B1220] dark:text-[#F1F5FF]">24 to 48 hours</strong>.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5 */}
        <section id="dispute-resolution" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <Phone className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              5. Need Help With an Order?
            </h2>
          </div>
          <div className="pl-12 space-y-4 text-sm sm:text-base leading-relaxed">
            <p>
              Please message our support team first if anything goes wrong with an order:
            </p>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1">
                <span className="text-xs font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">Email</span>
                <p className="font-bold text-[#0B1220] dark:text-[#F1F5FF] text-sm break-all">
                  <a href={`mailto:${contact.email}`} className="hover:text-[#1D4ED8] dark:hover:text-[#3B82F6]">
                    {contact.email}
                  </a>
                </p>
              </div>

              <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1">
                <span className="text-xs font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">WhatsApp / Phone</span>
                <p className="font-bold text-[#0B1220] dark:text-[#F1F5FF] text-sm">
                  {contact.phone ? (
                    <a
                      href={contact.whatsappDigits ? `https://wa.me/${contact.whatsappDigits}` : `tel:${contact.phone}`}
                      target={contact.whatsappDigits ? "_blank" : undefined}
                      rel={contact.whatsappDigits ? "noopener noreferrer" : undefined}
                      className="hover:text-[#1D4ED8] dark:hover:text-[#3B82F6]"
                    >
                      {contact.phone}
                    </a>
                  ) : (
                    <span>Available in Support Chat</span>
                  )}
                </p>
              </div>

              <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1">
                <span className="text-xs font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">Hours</span>
                <p className="font-bold text-[#0B1220] dark:text-[#F1F5FF] text-xs sm:text-sm">
                  5:00 AM – 11:59 PM GMT
                </p>
                <p className="text-[11px] text-[#4F5D78] dark:text-[#8F9EBC]">Monday – Sunday</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </LegalPageShell>
  );
}

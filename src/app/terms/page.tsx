import type { Metadata } from "next";
import Link from "next/link";
import { LegalPageShell } from "@/components/legal/legal-page-shell";
import { getSiteContactInfo } from "@/lib/site-contact";
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Server,
  CreditCard,
  Ban,
  Scale,
  Users,
  Store,
  Clock,
  Layers,
  Phone,
  Mail,
  MessageSquare,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Service — DataPlaza",
  description:
    "Simple terms for buying and selling mobile data, using online shops, and paying with MoMo on DataPlaza.",
};

export default async function TermsOfServicePage() {
  const contact = await getSiteContactInfo();

  return (
    <LegalPageShell
      currentSlug="terms"
      title="Terms of Service"
      badge="Terms"
      lastUpdated="Last Updated: 1st October, 2026"
      description="These terms explain how DataPlaza works and what you agree to when you use our site, shops, or API in Ghana."
      supportEmail={contact.email}
      supportPhone={contact.phone}
      whatsappDigits={contact.whatsappDigits}
    >
      <div className="space-y-10 text-[#4F5D78] dark:text-[#8F9EBC]">
        {/* Preamble / Introduction */}
        <section className="space-y-3">
          <p className="text-base leading-relaxed">
            Welcome to <strong className="text-[#0B1220] dark:text-[#F1F5FF]">DataPlaza</strong> (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;). These Terms explain how you can use our website, data plans, APIs, and online shops.
          </p>
          <div className="rounded-xl border border-[#1D4ED8]/20 bg-[#1D4ED8]/5 p-4 text-sm leading-relaxed dark:border-[#3B82F6]/20 dark:bg-[#3B82F6]/10">
            <span className="font-semibold text-[#1D4ED8] dark:text-[#3B82F6]">Agreement:</span> By opening an account, buying data, or using DataPlaza, you agree to these Terms under the laws of Ghana. If you do not agree, please do not use DataPlaza.
          </div>
        </section>

        {/* Section 1 */}
        <section id="services" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <Radio className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              1. What DataPlaza Does
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-relaxed pl-12">
            DataPlaza lets you buy and send mobile data bundles in Ghana for <strong className="text-[#0B1220] dark:text-[#F1F5FF]">MTN Ghana</strong>, <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Telecel Ghana</strong>, and <strong className="text-[#0B1220] dark:text-[#F1F5FF]">AT (AirtelTigo)</strong>. We work as an independent data seller and platform.
          </p>
        </section>

        {/* Section 2 */}
        <section id="accounts" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              2. Accounts &amp; Levels
            </h2>
          </div>
          <div className="pl-12 space-y-4 text-sm sm:text-base leading-relaxed">
            <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1.5">
              <h3 className="font-bold text-[#0B1220] dark:text-[#F1F5FF] flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                Standard Accounts
              </h3>
              <p className="text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                Every new user starts with a Standard Account to buy data for themselves or friends.
              </p>
            </div>

            <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1.5">
              <h3 className="font-bold text-[#0B1220] dark:text-[#F1F5FF] flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                Seller Upgrades
              </h3>
              <p className="text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                You can request an upgrade to become an Agent or Reseller. Upgrades unlock lower bulk prices, shop tools, and extra features.
              </p>
            </div>

            <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31] space-y-1.5">
              <h3 className="font-bold text-[#0B1220] dark:text-[#F1F5FF] flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#1D4ED8] dark:text-[#3B82F6]" />
                Keeping Your Account Safe
              </h3>
              <p className="text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                Keep your password private. You are responsible for all orders and actions made on your account.
              </p>
            </div>
          </div>
        </section>

        {/* SMS & Verification Alerts */}
        <section id="sms-alerts" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              SMS &amp; Verification Alerts
            </h2>
          </div>
          <div className="pl-12 space-y-3 text-sm sm:text-base leading-relaxed">
            <p>
              When you sign up, log in, or reset your password, DataPlaza may send a one-time SMS code to your phone number to keep your account safe.
            </p>
            <p>
              By giving your phone number, you agree to receive these security and order alert SMS messages. Standard network rates may apply, and you can contact support if you need help.
            </p>
          </div>
        </section>

        {/* Section 3 */}
        <section id="storefronts" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <Store className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              3. Online Shops
            </h2>
          </div>
          <div className="pl-12 space-y-3 text-sm sm:text-base leading-relaxed">
            <p>
              Agents and resellers can open their own online shop on DataPlaza to sell data bundles to their customers.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-[#4F5D78] dark:text-[#8F9EBC]">
              <li>
                <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Your Shop:</strong> Shop owners set their own selling prices and handle first-line support for their buyers.
              </li>
              <li>
                <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Honest Branding:</strong> Shop owners must not pretend to be MTN, Telecel, AT, or the owners of DataPlaza.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 4 */}
        <section id="verification" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#FF4F17] dark:bg-[#FF6B3D]/15 dark:text-[#FF6B3D] border border-[#FF4F17]/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              4. Checking Phone Numbers
            </h2>
          </div>
          <div className="pl-12 space-y-4 text-sm sm:text-base leading-relaxed">
            <div className="rounded-xl border border-[#FF4F17]/30 bg-[#FEF3C7]/60 p-4 dark:border-[#FF6B3D]/20 dark:bg-[#FF6B3D]/10 space-y-2">
              <h3 className="font-bold text-[#92400E] dark:text-[#FF6B3D]">
                Number Check
              </h3>
              <p className="text-sm text-[#0B1220] dark:text-[#F1F5FF]">
                Data can only be sent to valid phone numbers that pass DataPlaza&apos;s number check.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                Wrong or Invalid Numbers
              </h3>
              <p className="text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                If you enter an invalid or unverified number, DataPlaza blocks the order before payment is taken.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-bold text-[#0B1220] dark:text-[#F1F5FF]">
                Double-Check Before Paying
              </h3>
              <p className="text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                Please make sure you pick the right network for the phone number. Once data is sent to a valid number, it cannot be reversed.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5 */}
        <section id="payments" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <CreditCard className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              5. Payments &amp; Prices
            </h2>
          </div>
          <div className="pl-12 space-y-3 text-sm sm:text-base leading-relaxed">
            <p>
              All payments on DataPlaza are in Ghana Cedis (GHS) and handled safely through <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Paystack</strong>.
            </p>
            <ul className="list-disc pl-5 space-y-2 text-[#4F5D78] dark:text-[#8F9EBC]">
              <li>
                <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Safe Payments:</strong> We never store your card numbers or Mobile Money PINs.
              </li>
              <li>
                <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Price Updates:</strong> Data prices may change from time to time based on mobile network rates.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 6 */}
        <section id="delivery" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              6. Delivery Speed &amp; Network Delays
            </h2>
          </div>
          <div className="pl-12 space-y-4 text-sm sm:text-base leading-relaxed">
            <p>
              <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Fast Delivery:</strong> Most data orders arrive within a few minutes.
            </p>
            <p>
              <strong className="text-[#0B1220] dark:text-[#F1F5FF]">Network Outages:</strong> Delivery depends on MTN, Telecel, and AT networks. DataPlaza is not responsible for delays caused by mobile network downtime.
            </p>
            <div className="rounded-xl border border-[#D8DFEE] bg-[#F4F6FB] p-4 dark:border-[#242E47] dark:bg-[#161D31]">
              <p className="font-semibold text-[#0B1220] dark:text-[#F1F5FF] text-sm">
                Report delays within 24 hours:
              </p>
              <p className="mt-1 text-[#4F5D78] dark:text-[#8F9EBC] text-sm">
                If you paid for data and it has not arrived, please message support within 24 hours so we can check with the network and fix it.
              </p>
            </div>
          </div>
        </section>

        {/* Section 7 */}
        <section id="prohibited" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              <Ban className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              7. What Is Not Allowed
            </h2>
          </div>
          <div className="pl-12 space-y-3 text-sm sm:text-base leading-relaxed">
            <p>You must not use DataPlaza for:</p>
            <ul className="list-disc pl-5 space-y-2 text-[#4F5D78] dark:text-[#8F9EBC]">
              <li>Fraud, scams, or any illegal activity.</li>
              <li>Scraping the site or using unauthorized bots.</li>
              <li>Sharing fake shop links or misleading buyers.</li>
            </ul>
          </div>
        </section>

        {/* Section 8 */}
        <section id="liability" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <Scale className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              8. Responsibility &amp; Law
            </h2>
          </div>
          <div className="pl-12 space-y-3 text-sm sm:text-base leading-relaxed">
            <p>
              As far as Ghanaian law allows, DataPlaza is not responsible for indirect losses caused by mobile network delays or outages.
            </p>
            <p className="font-semibold text-[#0B1220] dark:text-[#F1F5FF]">
              These Terms follow the laws of the Republic of Ghana.
            </p>
          </div>
        </section>

        {/* Section 9 */}
        <section id="contact" className="space-y-4 border-t border-[#D8DFEE] pt-8 dark:border-[#242E47]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1D4ED8]/10 text-[#1D4ED8] dark:bg-[#3B82F6]/15 dark:text-[#3B82F6] border border-[#1D4ED8]/20 dark:border-[#3B82F6]/20">
              <Phone className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0B1220] dark:text-[#F1F5FF]">
              9. Contact Support
            </h2>
          </div>
          <div className="pl-12 space-y-4 text-sm sm:text-base leading-relaxed">
            <p>
              Have a question about these Terms or an order? Reach out to us:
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
                <span className="text-xs font-semibold text-[#4F5D78] dark:text-[#8F9EBC]">Phone / WhatsApp</span>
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

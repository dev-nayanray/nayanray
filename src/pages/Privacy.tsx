import LegalLayout from "../components/LegalLayout";
import { PROFILE } from "../data/profile";

/* ------------------------------------------------------------------ */
/*  Privacy Policy — real content covering what this site actually    */
/*  collects: contact/proposal forms, newsletter, checkout via Stripe, */
/*  license activation API, and Vercel analytics.                      */
/* ------------------------------------------------------------------ */

const UPDATED = "September 22, 2026";

function Li({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span className="text-brand-500 mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />
      <span>{children}</span>
    </li>
  );
}

export default function Privacy() {
  return (
    <LegalLayout
      title="Privacy Policy"
      seoTitle="Privacy Policy | Nayan Ray"
      description="How nayanray.com collects, uses, and protects your data — contact forms, purchases, license activation, cookies, and your GDPR/CCPA rights."
      canonical="/privacy"
      updated={UPDATED}
      intro={`This Privacy Policy explains what information ${PROFILE.website} ("the Site", operated by ${PROFILE.name}) collects, why it is collected, and the choices you have. It covers the portfolio, blog, digital products (plugins, themes, scripts, SaaS), and the license/checkout systems.`}
      sections={[
        {
          id: "overview",
          title: "Overview & Scope",
          body: (
            <>
              <p>
                I am an independent developer, not a company. I collect the minimum amount of
                personal data needed to run the Site, deliver digital products, provide support,
                and comply with the law. I never sell your personal data to anyone.
              </p>
              <p>
                This policy applies to all pages under this domain, including product pages,
                documentation, checkout, and the license activation API used by my WordPress
                plugins.
              </p>
            </>
          ),
        },
        {
          id: "data-we-collect",
          title: "Information I Collect",
          body: (
            <>
              <p><strong>Information you give me directly:</strong></p>
              <ul className="space-y-2 my-2">
                <Li><strong>Contact form</strong> — name, email, subject, and message.</Li>
                <Li><strong>Project inquiry form</strong> — name, email, phone (optional), company (optional), budget range, timeline, and project description.</Li>
                <Li><strong>Newsletter signup</strong> — email address only.</Li>
                <Li><strong>Checkout</strong> — name, email, country, and billing details. Card data is <strong>never</strong> touched by this Site — it goes directly to Stripe (see below).</Li>
                <Li><strong>License activation</strong> — license key, email, and the URL of the site activating the plugin.</Li>
              </ul>
              <p><strong>Information collected automatically:</strong></p>
              <ul className="space-y-2 my-2">
                <Li>Anonymous analytics (page views, referrers, country, device type) via Vercel Analytics. No cross-site tracking, no advertising cookies.</Li>
                <Li>Standard server logs (IP address, user agent, timestamp) kept briefly for security and abuse prevention.</Li>
              </ul>
            </>
          ),
        },
        {
          id: "payments",
          title: "Payments & Stripe",
          body: (
            <>
              <p>
                Payments are processed by <a href="https://stripe.com" target="_blank" rel="noopener noreferrer" className="text-brand-600 dark:text-brand-300 underline underline-offset-2">Stripe</a>,
                a PCI-DSS Level 1 certified payment provider. When you purchase a product:
              </p>
              <ul className="space-y-2 my-2">
                <Li>Card details are entered into Stripe's secure element and sent directly to Stripe — they never reach my servers or database.</Li>
                <Li>I receive only your name, email, country, and the payment status/amount, which is used to issue your license and receipt.</Li>
                <Li>Stripe handles refunds; I trigger them on request within the 14-day refund window.</Li>
              </ul>
              <p>
                Stripe's own privacy policy applies to payment data:{" "}
                <a href="https://stripe.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-brand-600 dark:text-brand-300 underline underline-offset-2">
                  stripe.com/legal/privacy-policy
                </a>.
              </p>
            </>
          ),
        },
        {
          id: "how-we-use",
          title: "How Your Information Is Used",
          body: (
            <>
              <ul className="space-y-2">
                <Li>To respond to contact and project inquiries.</Li>
                <Li>To deliver purchased products, license keys, updates, and receipts.</Li>
                <Li>To validate and manage plugin licenses (activation limits, deactivation).</Li>
                <Li>To provide technical support for products you own.</Li>
                <Li>To send the newsletter, if you subscribed — every email includes an unsubscribe link.</Li>
                <Li>To understand aggregate site usage and improve content and products.</Li>
                <Li>To detect abuse, fraud, and unauthorized license use.</Li>
              </ul>
            </>
          ),
        },
        {
          id: "legal-basis",
          title: "Legal Basis (GDPR)",
          body: (
            <>
              <p>Where the EU/UK GDPR applies, processing relies on:</p>
              <ul className="space-y-2 my-2">
                <Li><strong>Contract</strong> — fulfilling your order, delivering licenses, and providing support.</Li>
                <Li><strong>Consent</strong> — newsletter subscription and optional analytics.</Li>
                <Li><strong>Legitimate interest</strong> — site security, fraud prevention, and improving the Site.</Li>
                <Li><strong>Legal obligation</strong> — tax and accounting records for sales.</Li>
              </ul>
            </>
          ),
        },
        {
          id: "storage",
          title: "Data Storage & Retention",
          body: (
            <>
              <p>
                The Site's backend and database are hosted on managed platforms (Vercel and
                Supabase) with encryption in transit (TLS) and at rest. Access is restricted to
                me, the site owner, protected by strong authentication.
              </p>
              <ul className="space-y-2 my-2">
                <Li>Contact inquiries are kept up to 24 months, then deleted.</Li>
                <Li>Order and license records are kept as long as needed for the license to function and for tax/accounting requirements (typically 7 years).</Li>
                <Li>Newsletter data is deleted immediately on unsubscribe.</Li>
                <Li>Analytics data is aggregate and anonymous; it cannot be traced back to you.</Li>
              </ul>
            </>
          ),
        },
        {
          id: "sharing",
          title: "Who I Share Data With",
          body: (
            <>
              <p>I do not sell or rent personal data. I share only with service providers necessary to run the Site:</p>
              <ul className="space-y-2 my-2">
                <Li><strong>Stripe</strong> — payment processing.</Li>
                <Li><strong>Vercel</strong> — hosting and anonymous analytics.</Li>
                <Li><strong>Supabase</strong> — managed database and file storage.</Li>
                <Li><strong>Email provider</strong> — delivering receipts and the newsletter.</Li>
              </ul>
              <p>
                Data may also be disclosed if required by law, court order, or to protect the
                rights and safety of the Site or its users.
              </p>
            </>
          ),
        },
        {
          id: "cookies",
          title: "Cookies & Tracking",
          body: (
            <>
              <p>
                The Site uses only what is needed to function: a session preference for your
                light/dark theme choice (stored locally in your browser) and anonymous analytics.
                There are no advertising cookies, no social-media pixels, and no cross-site
                trackers. You can block or clear cookies in your browser at any time without
                losing access to any feature except the theme preference.
              </p>
            </>
          ),
        },
        {
          id: "your-rights",
          title: "Your Rights",
          body: (
            <>
              <p>Depending on where you live, you have the right to:</p>
              <ul className="space-y-2 my-2">
                <Li>Access the personal data I hold about you.</Li>
                <Li>Correct inaccurate or incomplete data.</Li>
                <Li>Delete your data ("right to be forgotten"), subject to legal retention duties.</Li>
                <Li>Object to or restrict processing, and withdraw consent at any time.</Li>
                <Li>Receive your data in a portable format.</Li>
                <Li>Opt out of sale/sharing — note that I never sell personal data in the first place (CCPA/CPRA).</Li>
                <Li>Lodge a complaint with your local data protection authority.</Li>
              </ul>
              <p>
                To exercise any right, email{" "}
                <a href={`mailto:${PROFILE.email}`} className="text-brand-600 dark:text-brand-300 underline underline-offset-2">{PROFILE.email}</a>.
                I respond within 30 days at the latest, usually within a couple of days.
              </p>
            </>
          ),
        },
        {
          id: "children",
          title: "Children's Privacy",
          body: (
            <>
              <p>
                The Site is not directed at children under 13 (or 16 in the EEA), and I do not
                knowingly collect their data. If you believe a child has provided personal
                information, contact me and I will delete it promptly.
              </p>
            </>
          ),
        },
        {
          id: "changes",
          title: "Changes to This Policy",
          body: (
            <>
              <p>
                I may update this policy as the Site evolves (for example, new products or
                providers). Material changes will be announced on the Site, and the "Last
                updated" date above will always reflect the current version. Continued use of
                the Site after changes means you accept the revised policy.
              </p>
            </>
          ),
        },
        {
          id: "contact",
          title: "Contact & Data Controller",
          body: (
            <>
              <p>
                The data controller is <strong>{PROFILE.name}</strong>, {PROFILE.location}.
                For any privacy question, request, or complaint:
              </p>
              <ul className="space-y-2 my-2">
                <Li>Email: <a href={`mailto:${PROFILE.email}`} className="text-brand-600 dark:text-brand-300 underline underline-offset-2">{PROFILE.email}</a></Li>
                <Li>Phone: {PROFILE.phone}</Li>
                <Li>WhatsApp: available via the contact page</Li>
              </ul>
            </>
          ),
        },
      ]}
    />
  );
}
